import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { setTimeout as delay } from "node:timers/promises"

const load = (path) => import(pathToFileURL(join(process.cwd(), path)))
const { startFixtures } = await load("scripts/admin-http/fixtures.mjs")
const { actionData, pathFor, sessionCookies, waitForServer } = await load("scripts/admin-http/helpers.mjs")
const fixture = await startFixtures()
const origin = "http://localhost:3067"
const app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3067", "-H", "localhost"], { windowsHide: true, stdio: "ignore", env: {
  ...process.env, NODE_ENV: "production", OFFSPACE_BACKEND_API_URL: fixture.origin,
  OFFSPACE_BACKEND_RESTAURANT_TOKEN: fixture.restaurantToken, SUPABASE_URL: fixture.origin,
  SUPABASE_PUBLISHABLE_KEY: "fixture-publishable-key"
}})
const profile = await mkdtemp(join(tmpdir(), "fasanauri-toast-check-"))
const chrome = spawn(join(process.env.ProgramFiles, "Google", "Chrome", "Application", "chrome.exe"), [
  "--headless", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0", "--user-data-dir=" + profile, "about:blank"
], { windowsHide: true, stdio: "ignore" })
const wait = async (fn, label) => {
  for (let attempt = 0; attempt < 100; attempt++) {
    const result = await fn()
    if (result) return result
    await delay(100)
  }
  throw new Error("Timed out: " + label)
}
let socket
try {
  await waitForServer(origin, app)
  const port = await wait(async () => (await readFile(join(profile, "DevToolsActivePort"), "utf8").catch(() => "")).split("\n")[0], "Chrome port")
  const endpoint = await wait(async () => (await fetch("http://127.0.0.1:" + port + "/json/list").catch(() => null))?.json(), "DevTools endpoint")
  socket = new WebSocket(endpoint[0].webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  const pending = new Map()
  let index = 0
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    const response = pending.get(message.id)
    if (response) {
      pending.delete(message.id)
      if (message.error) response.reject(Error(message.error.message))
      else response.resolve(message.result)
    }
  }
  const cdp = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++index, { resolve, reject })
    socket.send(JSON.stringify({ id: index, method, params }))
  })
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await cdp("Runtime.evaluate", { expression, returnByValue: true })
    if (exceptionDetails) throw Error(result.description ?? exceptionDetails.text)
    return result.value
  }
  const q = JSON.stringify
  const buttons = "Array.from(document.querySelectorAll('button'))"
  const described = (label) => buttons + ".find(button => button.getAttribute('aria-label') === " + q(label) + ")"
  const toast = (message) => "Array.from(document.querySelectorAll('[data-catalog-toast-viewport] [data-type]')).find(element => element.textContent.includes(" + q(message) + "))"
  const dialog = "document.querySelector('[role=dialog]')"
  const form = dialog + "?.querySelector('form')"
  const submit = async () => {
    await wait(() => evaluate("Boolean("+ dialog +"?.querySelector('button[type=submit]:not(:disabled)'))"), "save enabled")
    await evaluate(dialog + ".querySelector('button[type=submit]').click()")
  }
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAIAAAUAAcG+1vMAAAAASUVORK5CYII="
  const selectFile = async () => {
    await wait(() => evaluate("Boolean(" + form + "?.querySelector('input[type=file]'))"), "file input")
    await evaluate("(() => { const input = " + form + ".querySelector('input[type=file]'); const files = new DataTransfer(); files.items.add(new File([Uint8Array.from(atob(" + q(png) + "), c => c.charCodeAt(0))], 'test-photo.png', { type: 'image/png' })); input.files = files.files; input.dispatchEvent(new Event('change', { bubbles: true })); })()")
    await wait(() => evaluate(dialog + "?.textContent.includes('test-photo.png')"), "selected file label")
  }
  const enter = async () => {
    await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 })
    await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13 })
  }
  await cdp("Network.enable")
  console.log("Browser connected")
  for (const locale of ["ka", "en", "ru"]) {
    const { Admin: messages } = JSON.parse(await readFile(join(process.cwd(), "messages", locale + ".json"), "utf8"))
    const loginPath = origin + pathFor(locale)
    const login = actionData(await (await fetch(loginPath)).text())
    login.set("email", "owner@example.test")
    login.set("password", "fixture-password")
    const signedIn = await fetch(loginPath, { method: "POST", headers: { origin }, body: login, redirect: "manual" })
    assert.equal(signedIn.status, 303)
    for (const entry of sessionCookies(signedIn).split("; ")) {
      const equals = entry.indexOf("=")
      await cdp("Network.setCookie", { name: entry.slice(0, equals), value: entry.slice(equals + 1), url: origin, secure: true, httpOnly: true })
    }
    for (const width of [390, 1440]) {
      await cdp("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 })
      await cdp("Page.navigate", { url: origin + pathFor(locale, "/" + fixture.ids.restaurantId + "/menu") })
      await wait(() => evaluate("Boolean(document.querySelector('[data-menu-workspace]'))"), locale + " menu")
      await delay(500)
      await evaluate("(() => { const fetch = window.fetch; window.fetch = async (...args) => { if (args[1]?.method === 'POST' && String(args[0]).startsWith('/api/admin')) await new Promise(resolve => setTimeout(resolve, 900)); return fetch(...args); }; })()")
      for (const [kind, name, label] of [["category", "Test", messages.editCategory], ["product", "Fixture item", messages.editProduct]]) {
        const trigger = described(label + ": " + name)
        await wait(() => evaluate("Boolean(" + trigger + ")"), kind + " trigger")
        if (kind === "category" && width === 390) {
          const aside = "document.querySelector('aside[aria-label=" + q(messages.categories) + "]')"
          await evaluate(aside + "?.querySelector('button[aria-expanded=false]')?.click()")
          await delay(330)
        }
        await wait(() => evaluate("Boolean(" + trigger + "?.checkVisibility({visibilityProperty:true}))"), kind + " trigger visible")
        await evaluate(trigger + ".focus()")
        await enter()
        await selectFile()
        fixture.state.imageWriteFailed = true
        await submit()
        const loading = messages.savingCatalogRecordToast.replace("{name}", name)
        await wait(() => evaluate("Boolean(" + toast(loading) + ")"), "named loading toast")
        const retry = messages.imageUploadRetry.replace("{name}", name)
        await wait(() => evaluate("Boolean(" + toast(retry) + "?.textContent.includes(" + q(messages.imageUploadFailed) + "))"), "named image error toast")
        assert.equal(await evaluate(dialog + "?.textContent.includes('test-photo.png')"), true)
        fixture.state.imageWriteFailed = false
        await submit()
        const success = messages.savedCatalogRecordToast.replace("{name}", name)
        await wait(() => evaluate("Boolean(" + toast(success) + ")"), "named success toast")
        if (kind === "product") {
          await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 })
          await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 })
        }
        await wait(() => evaluate("!" + dialog), "dialog closed")
      }
      console.log(locale + " at " + width + "px: keyboard entry and named loading, partial failure and successful retry for both image editors")
    }
  }
} finally {
  socket?.close()
  chrome.kill()
  app.kill()
  fixture.server.close()
}
