import { issueFixtureSession } from "./issueFixtureSession.mjs"
import { createFixtureCatalog } from "./createFixtureCatalog.mjs"
import { getCatalogFixtureResponse } from "./getCatalogFixtureResponse.mjs"
import { getFixturePublicItem } from "./getFixturePublicItem.mjs"
import { getFixturePublicMenu } from "./getFixturePublicMenu.mjs"
import { storeFixtureCatalogImage } from "./storeFixtureCatalogImage.mjs"

import { fixtureId } from "./fixtureId.mjs"
import { createServer } from "node:http"
import { randomUUID } from "node:crypto"

export { fixtureId }

export const startFixtures = async () => {
  const catalog = createFixtureCatalog()
  const {
    restaurantId,
    menuId,
    categoryId,
    itemId,
    locationId,
    alternateLocationId,
    groupId,
    menu,
    locations,
    user,
  } = catalog

  const restaurantToken = `AURANTREST.${fixtureId(40)}.fixture-restaurant-token`
  const sessions = new Map()
  const state = {
    forbidden: false,
    role: "owner",
    membershipRestaurantId: restaurantId,
    forbiddenMessage: "private membership detail",
    unavailable: false,
    writes: 0,
    lastBody: null,
    invalidResponse: false,
    categoryImagesSupported: true,
    rejectModifierAttachment: false,
    modifierOptionReads: 0,
    optionWriteUnconfirmed: false,
    publicItemReads: 0,
    itemPageOffsets: [],
    lastImage: null,
    imageWriteFailed: false,
    availabilityFailureLocation: null,
  }

  const issueSession = (expired = false) => issueFixtureSession(user, sessions, expired)
  const authenticate = (req) =>
    [...sessions.values()].find(
      (session) => req.headers.authorization === `Bearer ${session.access_token}`
    )

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1")
    const json = (value, status = 200) => {
      res.writeHead(status, { "content-type": "application/json" })
      res.end(JSON.stringify(value))
    }

    let body = {}

    if (req.method !== "GET") {
      const chunks = []

      for await (const chunk of req) {
        chunks.push(chunk)
      }

      try {
        const bytes = Buffer.concat(chunks)
        const contentType = req.headers["content-type"] ?? ""
        body = contentType.startsWith("multipart/form-data;")
          ? await new Response(bytes, { headers: { "content-type": contentType } }).formData()
          : JSON.parse(bytes.toString() || "{}")
      } catch {
        json({}, 400)

        return
      }
    }

    if (url.pathname.startsWith("/auth/v1/")) {
      if (req.headers.apikey !== "fixture-publishable-key") {
        json({}, 401)

        return
      }

      if (url.pathname === "/auth/v1/token") {
        if (url.searchParams.get("grant_type") === "refresh_token") {
          if (!sessions.has(body.refresh_token)) {
            json({ error_code: "refresh_token_not_found" }, 400)

            return
          }

          sessions.delete(body.refresh_token)
          json(issueSession())
        } else if (body.email === user.email && body.password === "fixture-password") {
          json(issueSession())
        } else {
          json({ error: "invalid_grant", error_description: "Invalid login credentials" }, 400)
        }

        return
      }

      if (!authenticate(req)) {
        json({ message: "Invalid token" }, 401)

        return
      }

      if (url.pathname === "/auth/v1/user") {
        json(user)

        return
      }

      if (url.pathname === "/auth/v1/logout") {
        const session = authenticate(req)
        sessions.delete(session.refresh_token)
        res.writeHead(204)
        res.end()

        return
      }
    }

    if (url.pathname === "/v1/restaurant") {
      if (req.headers.authorization !== `Bearer ${restaurantToken}`) {
        json({}, 401)

        return
      }

      json({ id: restaurantId, slug: "fixture", displayName: "Fixture restaurant" })

      return
    }

    if (url.pathname === "/v1/locations") {
      if (req.headers.authorization !== `Bearer ${restaurantToken}`) {
        json({}, 401)

        return
      }

      json({
        items: locations.filter(({ active }) => active),
        pagination: { limit: 100, offset: 0, hasMore: false },
      })

      return
    }

    const publicLocation = locations.find(
      ({ id, active }) => active && url.pathname.startsWith(`/v1/locations/${id}/menu`)
    )

    const menuPath = `/v1/locations/${publicLocation?.id}/menu`
    const itemPath = `${menuPath}/items/`

    if (publicLocation && (url.pathname === menuPath || url.pathname === `${menuPath}/items`)) {
      if (req.headers.authorization !== `Bearer ${restaurantToken}`) {
        json({}, 401)

        return
      }

      json(getFixturePublicMenu(url, { ...catalog, location: publicLocation }))

      return
    }

    if (publicLocation && url.pathname.startsWith(itemPath)) {
      if (req.headers.authorization !== `Bearer ${restaurantToken}`) {
        json({}, 401)

        return
      }

      state.publicItemReads++
      const item = getFixturePublicItem(
        { ...catalog, location: publicLocation },
        url.pathname.slice(itemPath.length),
        url.searchParams.get("locale")
      )

      json(item ?? {}, item ? 200 : 404)

      return
    }

    if (!authenticate(req)) {
      json({}, 401)

      return
    }

    if (state.forbidden) {
      json({ message: state.forbiddenMessage }, 403)

      return
    }

    if (state.unavailable) {
      json({ message: "private database detail" }, 503)

      return
    }

    const base = `/v1/admin/restaurants/${restaurantId}`

    if (url.pathname === `${base}/me`) {
      json({ restaurantId: state.membershipRestaurantId, userId: user.id, role: state.role })

      return
    }

    if (url.pathname === base) {
      if (state.role !== "owner") {
        json({ message: "Owner role required" }, 403)

        return
      }

      json({
        id: restaurantId,
        slug: "fixture",
        displayName: "Fixture restaurant",
        legalName: "Fixture",
        active: true,
      })

      return
    }

    if (req.method === "GET") {
      if (url.pathname.endsWith("/items")) {
        state.itemPageOffsets.push(Number(url.searchParams.get("offset")))
      }

      if (url.pathname.endsWith("/options")) {
        state.modifierOptionReads++
      }

      const data = getCatalogFixtureResponse(url, catalog, state)
      json(data ?? {}, data ? 200 : 404)

      return
    }

    const availabilityLocation = locations.find(
      ({ id }) =>
        url.pathname.startsWith(`${base}/locations/${id}/items/`) &&
        url.pathname.endsWith("/availability")
    )

    if (availabilityLocation && req.method === "PUT") {
      const changedItemId = url.pathname.split("/").at(-2)
      const itemExists = menu.categories.some((category) =>
        category.items.some(({ id }) => id === changedItemId)
      )

      if (availabilityLocation.menuId !== menuId || !itemExists) {
        json({}, 404)

        return
      }

      if (state.availabilityFailureLocation === availabilityLocation.id) {
        json({}, 503)

        return
      }

      state.writes++
      state.lastBody = body
      const change = { itemId: changedItemId, available: body.available }
      availabilityLocation.itemAvailabilityOverrides = [
        ...availabilityLocation.itemAvailabilityOverrides.filter(
          (entry) => entry.itemId !== changedItemId
        ),
        change,
      ]
      json({ locationId: availabilityLocation.id, ...change })

      return
    }

    if (url.pathname.startsWith(`${base}/menus/${menuId}/`)) {
      state.writes++
      state.lastBody = body
      const menuPath = `${base}/menus/${menuId}/`
      const upload = url.pathname
        .slice(menuPath.length)
        .match(/^(items|categories)\/([^/]+)\/image$/)

      if (req.method === "POST" && upload) {
        const [, collection, targetId] = upload
        const uploaded = await storeFixtureCatalogImage(menu, collection, targetId, body, state)
        json(uploaded.body, uploaded.status)

        return
      }

      const groupPath = `${base}/menus/${menuId}/modifier-groups`

      if (url.pathname === groupPath && req.method === "POST") {
        const group = { ...body, id: randomUUID(), options: [] }
        menu.modifierGroups.push(group)
        json({ id: group.id }, 201)

        return
      }

      const group = menu.modifierGroups.find(
        ({ id }) =>
          url.pathname === `${groupPath}/${id}` ||
          url.pathname.startsWith(`${groupPath}/${id}/options`)
      )

      if (group) {
        const optionsPath = `${groupPath}/${group.id}/options`

        if (url.pathname === `${groupPath}/${group.id}` && req.method === "DELETE") {
          menu.modifierGroups = menu.modifierGroups.filter(({ id }) => id !== group.id)
          json({ id: group.id })

          return
        }

        if (url.pathname === `${groupPath}/${group.id}` && req.method === "PUT") {
          Object.assign(group, body)
          json({ id: group.id })

          return
        }

        if (url.pathname === optionsPath && req.method === "POST") {
          const option = { ...body, id: randomUUID(), groupId: group.id }
          group.options.push(option)

          if (state.optionWriteUnconfirmed) {
            state.optionWriteUnconfirmed = false
            json({}, 503)

            return
          }

          json({ id: option.id, groupId: group.id }, 201)

          return
        }

        const option = group.options.find(({ id }) => url.pathname === `${optionsPath}/${id}`)

        if (option && req.method === "PUT") {
          Object.assign(option, body)
          json({ id: option.id, groupId: group.id })

          return
        }
      }

      const attachmentItem = menu.categories
        .flatMap((category) => category.items)
        .find(({ id }) => url.pathname === `${menuPath}items/${id}/modifier-groups`)

      if (attachmentItem && req.method === "PUT") {
        if (state.rejectModifierAttachment) {
          json({}, 409)

          return
        }

        attachmentItem.groupIds = body.groupIds
        json({ itemId: attachmentItem.id, groupIds: attachmentItem.groupIds })

        return
      }

      if (url.pathname.endsWith("/items") && req.method === "POST") {
        const created = { ...body, id: randomUUID(), groupIds: [] }
        menu.categories.find((category) => category.id === body.categoryId).items.push(created)
        json(
          { id: created.id, categoryId: created.categoryId, priceMinor: created.priceMinor },
          201
        )

        return
      }

      const targetItem = menu.categories
        .flatMap((category) => category.items)
        .find((entry) => url.pathname.endsWith(`/items/${entry.id}`))

      if (targetItem) {
        const oldCategory = menu.categories.find((category) => category.items.includes(targetItem))
        Object.assign(targetItem, body)

        if (oldCategory.id !== targetItem.categoryId) {
          oldCategory.items = oldCategory.items.filter((entry) => entry !== targetItem)
          menu.categories
            .find((category) => category.id === targetItem.categoryId)
            .items.push(targetItem)
        }

        json({
          id: targetItem.id,
          categoryId: targetItem.categoryId,
          priceMinor: targetItem.priceMinor,
        })

        return
      }

      if (url.pathname.endsWith("/categories") && req.method === "POST") {
        const category = { ...body, id: randomUUID(), items: [] }
        menu.categories.push(category)
        json({ id: category.id, sortOrder: category.sortOrder, visible: category.visible }, 201)

        return
      }

      const targetCategory = menu.categories.find((entry) =>
        url.pathname.endsWith(`/categories/${entry.id}`)
      )

      if (targetCategory && req.method === "PUT") {
        const { removeImage, ...data } = body
        Object.assign(targetCategory, data)

        if (removeImage) {
          targetCategory.imageKey = null
        }

        json({ id: targetCategory.id, sortOrder: data.sortOrder, visible: data.visible })

        return
      }
    }

    json({}, 404)
  })

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  const origin = `http://127.0.0.1:${server.address().port}`

  return {
    origin,
    server,
    state,
    restaurantToken,
    issueSession,
    ids: { restaurantId, menuId, categoryId, itemId, locationId, alternateLocationId, groupId },
  }
}
