function parseArg() {
  try {
    return JSON.parse($argument || "{}");
  } catch (e) {
    return {};
  }
}
const arg = parseArg();
function on(key) {
  const v = arg[key];
  if (v === undefined || v === null || v === "") return true;
  return v === "1" || v === 1 || v === true || v === "true";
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
  guides: on("guides"),
  exp: on("experiences"),
  zone: on("zones"),
  goods: on("goods"),
  coupon: on("coupon"),
  hot: on("hotsearch"),
};
if (name === "Sig.Front.SubSite.AppMercari.GetHomeInfoV2" && j.data) {
  const d = j.data;
  ["ads", "banners0", "banners1", "banners2", "banners3", "coupons"].forEach(function (k) {
    delete d[k];
  });
  if (OPT.guides) delete d.guides;
  if (OPT.exp) delete d.experiences;
  if (OPT.zone) {
    delete d.category_zones;
    if (Array.isArray(d.searchCat)) {
      d.searchCat = d.searchCat.filter(function (x) {
        return !/相机|明星|专区|动漫周边/.test(JSON.stringify(x || {}));
      });
    }
  }
  if (Array.isArray(d.modules)) {
    d.modules = d.modules.filter(function (m) {
      return !/相机专区|明星专区|相机|明星/.test(JSON.stringify(m || {}));
    });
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
if (name === "Sig.Front.SubSite.App.GetHotSearchV1" && opt_hot()) {
  j.data = [];
}
function opt_hot() {
  return OPT.hot;
}
if (name === "Sig.Front.AppFront.GetOpenAd") {
  j.data = null;
}
$done({ body: JSON.stringify(j) });
