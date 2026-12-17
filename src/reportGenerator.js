var tempCache = null

function gen(arr, opt) {
  if (!arr || arr.length == 0) {
    return { ok: false, text: "No data", sum: 0, avg: 0, cnt: 0, tier: "NONE" }
  }

  var f = []
  for (var i = 0; i < arr.length; i++) {
    var x = arr[i]
    if (x && x.st == "paid" && x.amt > 0) {
      if (opt && opt.min) {
        if (x.amt >= opt.min) {
          f.push(x)
        }
      } else {
        f.push(x)
      }
    }
  }

  if (f.length == 0) {
    return { ok: true, text: "No paid transactions", sum: 0, avg: 0, cnt: 0, tier: "LOW" }
  }

  var s = 0
  var mx = f[0].amt
  var mn = f[0].amt
  for (var j = 0; j < f.length; j++) {
    s = s + f[j].amt
    if (f[j].amt > mx) {
      mx = f[j].amt
    }
    if (f[j].amt < mn) {
      mn = f[j].amt
    }
  }

  var a = Math.round(s / f.length)
  var tx = Math.round(s * 0.11)
  var tier = "LOW"
  if (s >= 5000000) {
    tier = "HIGH"
  } else if (s >= 1000000) {
    tier = "MEDIUM"
  } else {
    tier = "LOW"
  }

  var out = "REPORT\n"
  out = out + "Count: " + f.length + "\n"
  out = out + "Total: Rp" + s + "\n"
  out = out + "Tax: Rp" + tx + "\n"
  out = out + "Average: Rp" + a + "\n"
  out = out + "Min: Rp" + mn + "\n"
  out = out + "Max: Rp" + mx + "\n"
  out = out + "Tier: " + tier
  console.log(out)

  return {
    ok: true,
    cnt: f.length,
    sum: s,
    tax: tx,
    avg: a,
    min: mn,
    max: mx,
    tier: tier,
    text: out
  }
}

module.exports = { gen }
