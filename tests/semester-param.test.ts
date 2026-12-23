import assert from "node:assert/strict"
import { test } from "node:test"
import { resolveSemesterParam, withSemesterHref } from "../lib/semester-param"

test("defaults to current semester with undefined querySemester when missing or invalid", () => {
  assert.deepEqual(resolveSemesterParam(undefined, 481, [481, 475, 472]), {
    semester: 481,
    querySemester: undefined,
  })
  assert.deepEqual(resolveSemesterParam("abc", 481, [481, 475, 472]), {
    semester: 481,
    querySemester: undefined,
  })
  assert.deepEqual(resolveSemesterParam("999", 481, [481, 475, 472]), {
    semester: 481,
    querySemester: undefined,
  })
  assert.deepEqual(resolveSemesterParam("481", 481, [481, 475, 472]), {
    semester: 481,
    querySemester: undefined,
  })
})

test("honours a valid past semester from string or array searchParam", () => {
  assert.deepEqual(resolveSemesterParam("472", 481, [481, 475, 472]), {
    semester: 472,
    querySemester: 472,
  })
  assert.deepEqual(resolveSemesterParam(["475", "472"], 481, [481, 475, 472]), {
    semester: 475,
    querySemester: 475,
  })
})

test("withSemesterHref appends semester only when non-default", () => {
  assert.equal(withSemesterHref("/members/12", undefined), "/members/12")
  assert.equal(withSemesterHref("/members/12", 472), "/members/12?semester=472")
  assert.equal(withSemesterHref("/leaderboard?tab=departments", 471), "/leaderboard?tab=departments&semester=471")
})
