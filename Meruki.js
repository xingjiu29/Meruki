function parseArg() {
  try {
    return JSON.parse($argument || "{}");
  } catch (e) {
    return {};
  }
}
const arg = parseArg();
console.log("MERUKI_ARG=" + JSON.stringify(arg));
function isOn(v) {
  if (v === "0" || v === 0 || v === false || v === "false") return false;
  return true;
}
function on(key, keyword) {
  if (Object.prototype.hasOwnProperty.call(arg, key)) return isOn(arg[key]);
  let found;
  Object.keys(arg).forEach(function (k) {
    if (keyword && k.indexOf(keyword) >= 0) found = arg[k];
  });
  if (found === undefined) return true;
  return isOn(found);
}
function rpcName(url) {
  const m = url.match(/[?&]n=([A-Za-z0-9_.]+)/);
  return m ? m[1] : "";
}
const name = rpcName($request.url);
let j;
try {
  j = JSON.parse($response.body);
} catch (e) {
  $done({});
  return;
}
const OPT = {
  guides: on("guides", "攻略"),
  exp: on("experiences", "体验"),
  zone: on("zones", "专区"),
  goods: on("goods", "商品"),
  coupon: on("coupon", "卡券"),
  hot: on("hotsearch", "热搜"),
};
console.log("MERUKI_OPT=" + JSON.stringify(OPT) + " name=" + name);
if (name === "Sig.Front.SubSite.AppMercari.GetHomeInfoV2" && j.data) {
  const d = j.data;
  ["ads", "banners0", "banners1", "banners2", "banners3", "coupons", "newbie"].forEach(function (k) {
    delete d[k];
  });
  if (OPT.guides) delete d.guides;
  if (OPT.exp) delete d.experiences;
  if (OPT.zone) {
    delete d.category_zones;
    d.searchCat = [];
  }
}
if (name === "Sig.Front.SubSite.AppMercari.GetHomeGoods" && OPT.goods) {
  const d = j.data;
  if (Array.isArray(d)) {
    j.data = [];
  } else if (d && typeof d === "object") {
    Object.keys(d).forEach(function (k) {
      if (Array.isArray(d[k])) d[k] = [];
    });
    ["hasMore", "hasNext", "has_next"].forEach(function (k) {
      if (k in d) d[k] = false;
    });
    ["total", "count", "totalCount"].forEach(function (k) {
      if (k in d) d[k] = 0;
    });
  } else {
    j.data = [];
  }
}
if (name === "Sig.Front.User.AppUser.GetNoticeMC" && j.data) {
  delete j.data.activity;
}
if (name === "Sig.Front.AppFront.GetCoupons" && OPT.coupon) {
  j.data = [];
  j.couponNum = 0;
}
if (name === "Sig.Front.SubSite.App.GetHotSearchV1" && OPT.hot) {
  j.data = [];
}
if (name === "Sig.Front.AppFront.GetOpenAd") {
  j.data = null;
}
$done({ body: JSON.stringify(j) });
