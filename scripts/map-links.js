/**
 * 游遍中国·宁夏篇 地图导航链接生成与坐标校验
 * 坐标系：高德/腾讯 GCJ-02；百度 BD-09（coord_type=bd09ll）。
 * 导出：NingxiaMapLinks（UMD：浏览器全局 + module.exports）。
 */

(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.NingxiaMapLinks = api;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // 省界多边形数据源：阿里云 DataV 公开行政区划 GeoJSON（640000 宁夏回族自治区），公开下载后按经度均匀抽稀。
  // 共 229 点，坐标系 GCJ-02 近似；仅用于境内外粗复核，非测绘精确边界。
  // 矩形外接框（PROV_BBOX）仅作粗筛；最终是否在宁夏境内由下方省界多边形逐环复核。
  const PROV_BBOX = {"minLng":104.298437,"maxLng":107.659274,"minLat":35.238304,"maxLat":39.38157};

  function inBBox(lng, lat) {
    return (
      lng >= PROV_BBOX.minLng && lng <= PROV_BBOX.maxLng &&
      lat >= PROV_BBOX.minLat && lat <= PROV_BBOX.maxLat
    );
  }

  // 宁夏省界多边形（GCJ-02 近似，抽稀自公开 GeoJSON；顺时针外环，点在多边形内复核，非测绘精确边界）。
  const PROV_POLY = [[106.444684,36.624941],[106.491052,36.685734],[106.514355,36.715611],[106.572762,36.733992],[106.616265,36.737667],[106.633801,36.75362],[106.658182,36.811349],[106.638724,36.870493],[106.609487,36.878373],[106.579204,36.930842],[106.540389,36.984399],[106.591108,36.94034],[106.643142,36.963122],[106.666748,37.016781],[106.629383,37.084332],[106.640208,37.118999],[106.698346,37.118375],[106.748761,37.100295],[106.773244,37.122988],[106.803257,37.145175],[106.870939,37.11584],[106.916228,37.122905],[106.922501,37.147169],[106.989069,37.118292],[107.031357,37.116547],[107.078266,37.129138],[107.13411,37.134706],[107.206715,37.12411],[107.277567,37.102415],[107.330882,37.129803],[107.317494,37.200242],[107.30812,37.237926],[107.25794,37.336986],[107.282457,37.467898],[107.345687,37.518842],[107.342146,37.581855],[107.3613,37.613279],[107.422035,37.665074],[107.430533,37.684214],[107.499192,37.76567],[107.582521,37.786761],[107.609297,37.778194],[107.659274,37.844114],[107.492549,37.944878],[107.417482,37.961522],[107.359378,38.052071],[107.288055,38.09675],[107.212077,38.133121],[107.128378,38.149394],[107.071319,38.138614],[107.014934,38.120371],[106.863756,38.155009],[106.704146,38.212689],[106.555395,38.263735],[106.482453,38.319489],[106.65137,38.492572],[106.767511,38.764952],[106.878358,38.881931],[106.971736,39.026215],[106.932617,39.076443],[106.847737,39.137873],[106.791049,39.241484],[106.793275,39.335913],[106.75129,39.38157],[106.643715,39.357798],[106.573302,39.342403],[106.523224,39.295713],[106.461444,39.282644],[106.327464,39.275947],[106.28902,39.219684],[106.277014,39.141713],[106.170822,39.163336],[106.112785,39.100835],[106.085739,39.036093],[106.070834,38.990253],[106.023757,38.955164],[105.986089,38.874993],[105.964135,38.834692],[105.909639,38.79128],[105.907953,38.737273],[105.873118,38.671588],[105.864822,38.607513],[105.856796,38.572194],[105.836697,38.475845],[105.835584,38.390357],[105.858145,38.308407],[105.80284,38.220305],[105.793768,38.067336],[105.811709,37.961563],[105.808674,37.875386],[105.760686,37.799899],[105.670579,37.775434],[105.610047,37.706978],[105.447436,37.696875],[105.359757,37.705164],[105.22689,37.678522],[105.110918,37.633795],[104.905175,37.566902],[104.623591,37.522563],[104.410497,37.481506],[104.336914,37.444067],[104.298437,37.41402],[104.404866,37.438315],[104.499491,37.42114],[104.58046,37.427307],[104.658055,37.412489],[104.661529,37.369383],[104.712518,37.328947],[104.664733,37.299558],[104.61951,37.291308],[104.600693,37.242656],[104.653435,37.203521],[104.717239,37.208502],[104.776422,37.246639],[104.823533,37.229378],[104.888247,37.158676],[104.916338,37.095806],[104.965269,37.03176],[105.049239,37.019777],[105.129296,36.996346],[105.179543,36.947463],[105.179004,36.892296],[105.240615,36.896797],[105.297505,36.843513],[105.332712,36.806049],[105.319627,36.742846],[105.240075,36.741426],[105.208578,36.680217],[105.241492,36.613689],[105.274371,36.577453],[105.260107,36.533662],[105.320133,36.536007],[105.370953,36.461642],[105.397088,36.407804],[105.401641,36.36996],[105.454215,36.322777],[105.466523,36.274599],[105.479136,36.212894],[105.505372,36.128455],[105.468176,36.101046],[105.407981,36.075818],[105.360432,36.044219],[105.333184,36.000634],[105.340266,35.909255],[105.370515,35.871128],[105.385387,35.853684],[105.374966,35.80433],[105.417221,35.815023],[105.457283,35.77165],[105.4818,35.727068],[105.56125,35.724614],[105.570086,35.716321],[105.679752,35.737603],[105.707843,35.737941],[105.756606,35.717294],[105.704268,35.702991],[105.714722,35.646979],[105.750367,35.623682],[105.76217,35.602921],[105.816464,35.575075],[105.834674,35.540986],[105.856223,35.511423],[105.902794,35.547305],[105.996711,35.526227],[106.02052,35.4939],[106.078523,35.509641],[106.072486,35.470176],[106.076196,35.446785],[106.100206,35.40198],[106.115854,35.362208],[106.166977,35.421009],[106.192067,35.412217],[106.249699,35.36684],[106.275328,35.329134],[106.320753,35.277711],[106.363614,35.238304],[106.410961,35.279796],[106.472269,35.310678],[106.502282,35.363058],[106.503496,35.415063],[106.470414,35.478792],[106.443638,35.519355],[106.478946,35.575202],[106.453789,35.636644],[106.434972,35.688515],[106.524539,35.739464],[106.597549,35.727957],[106.61613,35.741198],[106.651943,35.715475],[106.713757,35.704176],[106.751526,35.726095],[106.806258,35.709635],[106.827807,35.745301],[106.868983,35.774145],[106.902065,35.774948],[106.897681,35.808472],[106.911271,35.83125],[106.880786,35.880841],[106.861766,35.909044],[106.912923,35.932215],[106.938384,35.953144],[106.891847,35.966137],[106.917678,35.961201],[106.928436,36.011385],[106.949546,36.067941],[106.950592,36.099446],[106.932988,36.11431],[106.912552,36.153582],[106.874614,36.176891],[106.838801,36.221766],[106.808282,36.210876],[106.762925,36.215165],[106.716556,36.231983],[106.663443,36.262833],[106.638016,36.265943],[106.594311,36.270397],[106.561533,36.274053],[106.502417,36.271028],[106.480227,36.3161],[106.497426,36.313791],[106.531048,36.378982],[106.492435,36.399247],[106.503395,36.44173],[106.494762,36.494456],[106.453856,36.497849],[106.406881,36.536845],[106.362299,36.571049],[106.41838,36.562719],[106.471662,36.581303]];

  function pointInPolygon(lng, lat, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      const onEdge = (lng === xi && lat === yi) || (lng === xj && lat === yj);
      if (onEdge) return true;
      const intersect = ((yi > lat) !== (yj > lat)) &&
        (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /** 校验坐标是否为有效数字、非 0,0 且落在宁夏范围（bbox 粗筛 + 多边形复核）；点位名称必须非空 */
  function validatePoint(p) {
    if (!p || typeof p !== 'object') return false;
    const lng = Number(p.lng);
    const lat = Number(p.lat);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return false;
    if (lng === 0 || lat === 0) return false;
    if (typeof p.name !== 'string' || !p.name.trim()) return false;
    if (!inBBox(lng, lat)) return false;
    return pointInPolygon(lng, lat, PROV_POLY);
  }

  function checkPoint(p) {
    if (!validatePoint(p)) {
      throw new Error('点位名称缺失，或坐标缺失、非数字、为 0,0 或超出宁夏范围，请核对点位');
    }
    return true;
  }

  /** GCJ-02 转 BD-09 */
  function gcj02ToBd09(lng, lat) {
    const x = lng;
    const y = lat;
    const z = Math.sqrt(x * x + y * y) + 0.00002 * Math.sin(y * Math.PI * 3000 / 180);
    const theta = Math.atan2(y, x) + 0.000003 * Math.cos(x * Math.PI * 3000 / 180);
    const bdLng = z * Math.cos(theta) + 0.0065;
    const bdLat = z * Math.sin(theta) + 0.006;
    return { lng: bdLng, lat: bdLat };
  }

  /** BD-09 转 GCJ-02 */
  function bd09ToGcj02(bdLng, bdLat) {
    const x = bdLng - 0.0065;
    const y = bdLat - 0.006;
    const z = Math.sqrt(x * x + y * y) - 0.00002 * Math.sin(y * Math.PI * 3000 / 180);
    const theta = Math.atan2(y, x) - 0.000003 * Math.cos(x * Math.PI * 3000 / 180);
    const gcjLng = z * Math.cos(theta);
    const gcjLat = z * Math.sin(theta);
    return { lng: gcjLng, lat: gcjLat };
  }

  const enc = encodeURIComponent;

  /** 单点定位链接（高德/百度/腾讯） */
  function pointLink(point, platform) {
    checkPoint(point);
    const name = enc(point.name);
    const city = enc(point.city || '宁夏');
    if (platform === 'amap') {
      return `https://uri.amap.com/marker?position=${point.lng},${point.lat}&name=${name}&city=${city}&src=youbian-ningxia&callnative=1`;
    }
    if (platform === 'baidu') {
      const bd = gcj02ToBd09(point.lng, point.lat);
      return `https://api.map.baidu.com/marker?location=${bd.lat},${bd.lng}&title=${name}&content=${name}&output=html&coord_type=bd09ll&region=${city}`;
    }
    if (platform === 'qq') {
      return `https://apis.map.qq.com/uri/v1/marker?marker=coord:${point.lat},${point.lng};title=${name}&referer=youbian-ningxia`;
    }
    throw new Error('platform 仅支持 amap / baidu / qq');
  }

  /** 点到点路线链接 */
  function routeLink(from, to, platform) {
    checkPoint(from);
    checkPoint(to);
    const fromName = enc(from.name);
    const toName = enc(to.name);
    const city = enc(from.city || to.city || '宁夏');
    if (platform === 'amap') {
      return `https://uri.amap.com/navigation?from=${from.lng},${from.lat},${fromName}&to=${to.lng},${to.lat},${toName}&mode=car&policy=1&src=youbian-ningxia&callnative=1`;
    }
    if (platform === 'baidu') {
      const f = gcj02ToBd09(from.lng, from.lat);
      const t = gcj02ToBd09(to.lng, to.lat);
      return `https://api.map.baidu.com/direction?origin=${f.lat},${f.lng}&destination=${t.lat},${t.lng}&mode=driving&region=${city}&output=html&coord_type=bd09ll&src=youbian-ningxia`;
    }
    if (platform === 'qq') {
      return `https://apis.map.qq.com/uri/v1/routeplan?type=drive&from=${fromName}&fromcoord=${from.lat},${from.lng}&to=${toName}&tocoord=${to.lat},${to.lng}&referer=youbian-ningxia&policy=1`;
    }
    throw new Error('platform 仅支持 amap / baidu / qq');
  }

  /** 多点串联路线（途经点） */
  function multiStopLink(points, platform) {
    if (!Array.isArray(points) || points.length < 2) {
      throw new Error('多点串联至少需要 2 个点位');
    }
    points.forEach(checkPoint);
    const from = points[0];
    const to = points[points.length - 1];
    const via = points.slice(1, -1);
    if (platform === 'amap') {
      const viaStr = via.map(p => `${p.lng},${p.lat},${enc(p.name)}`).join(';');
      return `https://uri.amap.com/navigation?from=${from.lng},${from.lat},${enc(from.name)}&to=${to.lng},${to.lat},${enc(to.name)}&via=${viaStr}&mode=car&policy=1&src=youbian-ningxia&callnative=1`;
    }
    if (platform === 'baidu') {
      const f = gcj02ToBd09(from.lng, from.lat);
      const t = gcj02ToBd09(to.lng, to.lat);
      const v = via.map(p => { const b = gcj02ToBd09(p.lng, p.lat); return `${b.lat},${b.lng}`; }).join('|');
      return `https://api.map.baidu.com/direction?origin=${f.lat},${f.lng}&destination=${t.lat},${t.lng}&waypoints=${v}&mode=driving&region=${enc('宁夏')}&output=html&coord_type=bd09ll&src=youbian-ningxia`;
    }
    if (platform === 'qq') {
      const v = via.map(p => `${p.lat},${p.lng}`).join(';');
      return `https://apis.map.qq.com/uri/v1/routeplan?type=drive&from=${enc(from.name)}&fromcoord=${from.lat},${from.lng}&to=${enc(to.name)}&tocoord=${to.lat},${to.lng}&via=${v}&referer=youbian-ningxia`;
    }
    throw new Error('platform 仅支持 amap / baidu / qq');
  }

  /**
   * 关键词搜索链接（美食/购物/摄影点位无坐标时使用）
   * @param {string} keyword 搜索关键词
   * @param {string} platform amap / baidu / qq
   * @param {string} [city] 城市/地区名，默认「宁夏」
   */
  function searchLink(keyword, platform, city) {
    if (!keyword || typeof keyword !== 'string' || !keyword.trim()) throw new Error('keyword 不能为空');
    const kw = enc(keyword);
    const region = enc(city || '宁夏');
    if (platform === 'amap') {
      return `https://uri.amap.com/search?keyword=${kw}&city=${region}&src=youbian-ningxia&callnative=1`;
    }
    if (platform === 'baidu') {
      return `https://map.baidu.com/search/${kw}/?region=${region}&output=html`;
    }
    if (platform === 'qq') {
      return `https://apis.map.qq.com/uri/v1/search?keyword=${kw}&region=${region}&referer=youbian-ningxia`;
    }
    throw new Error('platform 仅支持 amap / baidu / qq');
  }

  /** 按地名归属选择地图 region（本篇统一「宁夏」） */
  function regionOf(/* name */) {
    return '宁夏';
  }

  /** 一次性返回三平台单点链接 */
  function buildAll(point) {
    return {
      amap: pointLink(point, 'amap'),
      baidu: pointLink(point, 'baidu'),
      qq: pointLink(point, 'qq'),
      order: ['amap', 'baidu', 'qq']
    };
  }

  return {
    GCJ_BBOX: PROV_BBOX,
    checkPoint,
    validatePoint,
    gcj02ToBd09,
    bd09ToGcj02,
    pointLink,
    routeLink,
    multiStopLink,
    searchLink,
    regionOf,
    buildAll
  };
});
