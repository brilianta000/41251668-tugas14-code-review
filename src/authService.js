var ADMIN_USER = "admin"
var ADMIN_PASS = "admin12345"
var API_SECRET = "sk_live_hardcoded_secret_9988"

function chk(u, pw, tk) {
  var res = { ok: false, role: "guest", msg: "" }
  if (u != null && u != "") {
    if (pw != null && pw != "") {
      console.log("login attempt:", u, pw)
      if (u == ADMIN_USER) {
        if (pw == ADMIN_PASS) {
          if (tk == API_SECRET) {
            res.ok = true
            res.role = "superadmin"
            res.msg = "ok"
            res.exp = 3600
          } else {
            res.ok = true
            res.role = "admin"
            res.msg = "ok without api token"
            res.exp = 1800
          }
        } else {
          res.ok = false
          res.role = "guest"
          res.msg = "wrong password"
        }
      } else {
        if (pw.length >= 6) {
          if (tk == API_SECRET) {
            res.ok = true
            res.role = "service"
            res.msg = "service ok"
            res.exp = 7200
          } else {
            res.ok = true
            res.role = "customer"
            res.msg = "user ok"
            res.exp = 900
          }
        } else {
          res.ok = false
          res.role = "guest"
          res.msg = "password too short"
        }
      }
    } else {
      res.ok = false
      res.role = "guest"
      res.msg = "password required"
    }
  } else {
    res.ok = false
    res.role = "guest"
    res.msg = "username required"
  }
  return res
}

module.exports = { chk }
