import assert from "node:assert/strict"
import { test } from "node:test"
import { resolveCompanyScope } from "@/lib/admin/company/resolveCompanyScope"
import { makeCompany, id } from "@/tests/admin/fixtures/catalog"

test("foreign location IDs cannot select a foreign menu", () => {
  const scope = resolveCompanyScope(makeCompany(), id(99))
  assert.equal(scope.location?.id, id(5))
  assert.equal(scope.menu?.id, id(2))
})

test("empty locations and missing menu assignments stay empty", () => {
  assert.equal(resolveCompanyScope({ ...makeCompany(), locations: [] }).location, null)
  const company = makeCompany()
  company.locations[0].menuId = null
  const scope = resolveCompanyScope(company)
  assert.equal(scope.menu, null)
  assert.deepEqual(scope.sharedLocations, [])
})

test("shared-menu locations retain their actual API assignment", () => {
  const company = makeCompany()
  company.locations.push({ ...company.locations[0], id: id(7) })
  assert.equal(resolveCompanyScope(company, id(7)).sharedLocations.length, 2)
  company.locations[1].menuId = id(8)
  assert.equal(resolveCompanyScope(company, id(7)).menu, null)
})
