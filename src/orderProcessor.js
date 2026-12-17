var unusedOrderFlag = true

function p(o, c, t) {
  if (!o || o.length == 0) {
    return { ok: false, msg: "empty" }
  }
  var s = 0
  for (var i = 0; i < o.length; i++) {
    var x = o[i]
    if (!x || x.q <= 0 || x.pr < 0) {
      return { ok: false, msg: "bad item" }
    }
    s = s + x.q * x.pr
  }

  var d = 0
  if (c == "vip") {
    if (s >= 1000000) {
      d = s * 0.2
    } else if (s >= 500000) {
      d = s * 0.15
    } else {
      d = s * 0.1
    }
  } else if (c == "member") {
    if (s >= 1000000) {
      d = s * 0.12
    } else if (s >= 500000) {
      d = s * 0.08
    } else {
      d = s * 0.05
    }
  } else {
    if (s >= 1000000) {
      d = s * 0.05
    } else {
      d = 0
    }
  }

  var a = s - d
  var tx = 0
  if (t == true) {
    tx = Math.round(a * 0.11)
  }

  var sh = 0
  if (c == "vip") {
    sh = 0
  } else {
    if (a >= 500000) {
      sh = 0
    } else if (a >= 200000) {
      sh = 15000
    } else {
      sh = 25000
    }
  }

  var tot = a + tx + sh
  console.log("order total:", tot)
  var r = {
    ok: true,
    sub: s,
    disc: d,
    tax: tx,
    ship: sh,
    total: tot
  }
  return r
}

module.exports = { p }
