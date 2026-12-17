/*!
* MediaElement.js
* http://www.mediaelementjs.com/
*
* Wrapper that mimics native HTML5 MediaElement (audio and video)
* using a variety of technologies (pure JavaScript, iframe)
*
* Copyright 2010-2017, John Dyer (http://j.hn/)
* License: MIT
*
*/
import { n as __commonJSMin, r as __toESM, t as require_document } from "./document.js";
// node_modules/global/window.js
var require_window = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var win;
	if (typeof window !== "undefined") win = window;
	else if (typeof global !== "undefined") win = global;
	else if (typeof self !== "undefined") win = self;
	else win = {};
	module.exports = win;
}));
// src/js/core/mejs.js
var import_window = /* @__PURE__ */ __toESM(require_window());
var mejs = {};
mejs.version = "7.1.0";
mejs.html5media = {
	/**
	* @type {String[]}
	*/
	properties: [
		"volume",
		"src",
		"currentTime",
		"muted",
		"duration",
		"paused",
		"ended",
		"buffered",
		"error",
		"networkState",
		"readyState",
		"seeking",
		"seekable",
		"currentSrc",
		"preload",
		"bufferedBytes",
		"bufferedTime",
		"initialTime",
		"startOffsetTime",
		"defaultPlaybackRate",
		"playbackRate",
		"played",
		"autoplay",
		"loop",
		"controls"
	],
	readOnlyProperties: [
		"duration",
		"paused",
		"ended",
		"buffered",
		"error",
		"networkState",
		"readyState",
		"seeking",
		"seekable"
	],
	/**
	* @type {String[]}
	*/
	methods: [
		"load",
		"play",
		"pause",
		"canPlayType"
	],
	/**
	* @type {String[]}
	*/
	events: [
		"loadstart",
		"durationchange",
		"loadedmetadata",
		"loadeddata",
		"progress",
		"canplay",
		"canplaythrough",
		"suspend",
		"abort",
		"error",
		"emptied",
		"stalled",
		"play",
		"playing",
		"pause",
		"waiting",
		"seeking",
		"seeked",
		"timeupdate",
		"ended",
		"ratechange",
		"volumechange"
	],
	/**
	* @type {String[]}
	*/
	mediaTypes: [
		"audio/mp3",
		"audio/ogg",
		"audio/oga",
		"audio/wav",
		"audio/x-wav",
		"audio/wave",
		"audio/x-pn-wav",
		"audio/mpeg",
		"audio/mp4",
		"video/mp4",
		"video/webm",
		"video/ogg",
		"video/ogv"
	]
};
import_window.default.mejs = mejs;
// src/js/utils/general.js
/**
*
* @param {String} input
* @return {string}
*/
function escapeHTML(input) {
	if (typeof input !== "string") throw new Error("Argument passed must be a string");
	const map = {
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;"
	};
	return input.replace(/[&<>"]/g, (c) => {
		return map[c];
	});
}
function debounce(func, wait, immediate = false) {
	if (typeof func !== "function") throw new Error("First argument must be a function");
	if (typeof wait !== "number") throw new Error("Second argument must be a numeric value");
	let timeout;
	return () => {
		const context = this, args = arguments;
		const later = () => {
			timeout = null;
			if (!immediate) func.apply(context, args);
		};
		const callNow = immediate && !timeout;
		clearTimeout(timeout);
		timeout = setTimeout(later, wait);
		if (callNow) func.apply(context, args);
	};
}
/**
* Determine if an object contains any elements
*
* @see http://stackoverflow.com/questions/679915/how-do-i-test-for-an-empty-javascript-object
* @param {Object} instance
* @return {Boolean}
*/
function isObjectEmpty(instance) {
	return Object.getOwnPropertyNames(instance).length <= 0;
}
/**
* Group a string of events into `document` (d) and `window` (w) events
*
* @param {String} events  List of space separated events
* @param {String} id      Namespace appended to events
* @return {{d: Array, w: Array}}
*/
function splitEvents(events, id) {
	const rwindow = /^((after|before)print|(before)?unload|hashchange|message|o(ff|n)line|page(hide|show)|popstate|resize|storage)\b/;
	const ret = {
		d: [],
		w: []
	};
	(events || "").split(" ").forEach((v) => {
		const eventName = `${v}${id ? `.${id}` : ""}`;
		if (eventName.startsWith(".")) {
			ret.d.push(eventName);
			ret.w.push(eventName);
		} else ret[rwindow.test(v) ? "w" : "d"].push(eventName);
	});
	ret.d = ret.d.join(" ");
	ret.w = ret.w.join(" ");
	return ret;
}
/**
*
* @param {string} eventName
* @param {*} target
* @return {Event|Object}
*/
function createEvent(eventName, target, isIframe) {
	if (typeof eventName !== "string") throw new Error("Event name must be a string");
	const eventFrags = eventName.match(/([a-z]+\.([a-z]+))/i), detail = {
		target,
		isIframe
	};
	if (eventFrags !== null) {
		eventName = eventFrags[1];
		detail.namespace = eventFrags[2];
	}
	return new window.CustomEvent(eventName, { detail });
}
/**
* Returns true if targetNode appears after sourceNode in the dom.
* @param {HTMLElement} sourceNode - the source node for comparison
* @param {HTMLElement} targetNode - the node to compare against sourceNode
*/
function isNodeAfter(sourceNode, targetNode) {
	return !!(sourceNode && targetNode && sourceNode.compareDocumentPosition(targetNode) & 2);
}
/**
* Determines if a value is a string
*
* @param {*} value to check
* @returns {Boolean} True if a value is a string
*/
function isString(value) {
	return typeof value === "string";
}
mejs.Utils = mejs.Utils || {};
mejs.Utils.escapeHTML = escapeHTML;
mejs.Utils.debounce = debounce;
mejs.Utils.isObjectEmpty = isObjectEmpty;
mejs.Utils.splitEvents = splitEvents;
mejs.Utils.createEvent = createEvent;
mejs.Utils.isNodeAfter = isNodeAfter;
mejs.Utils.isString = isString;
// src/js/utils/media.js
var typeChecks = [];
/**
*
* @param {String} url
* @return {String}
*/
function absolutizeUrl(url) {
	if (typeof url !== "string") throw new Error("`url` argument must be a string");
	const el = document.createElement("div");
	el.innerHTML = `<a href="${escapeHTML(url)}">x</a>`;
	return el.firstChild.href;
}
/**
* Get the format of a specific media, based on URL and additionally its mime type
*
* @param {String} url
* @param {String} type
* @return {String}
*/
function formatType(url, type = "") {
	return url && !type ? getTypeFromFile(url) : type;
}
/**
* Return the mime part of the type in case the attribute contains the codec
* (`video/mp4; codecs="avc1.42E01E, mp4a.40.2"` becomes `video/mp4`)
*
* @see http://www.whatwg.org/specs/web-apps/current-work/multipage/video.html#the-source-element
* @param {String} type
* @return {String}
*/
function getMimeFromType(type) {
	if (typeof type !== "string") throw new Error("`type` argument must be a string");
	return type && type.indexOf(";") > -1 ? type.substr(0, type.indexOf(";")) : type;
}
/**
* Get the type of media based on URL structure
*
* @param {String} url
* @return {String}
*/
function getTypeFromFile(url) {
	if (typeof url !== "string") throw new Error("`url` argument must be a string");
	for (let i = 0, total = typeChecks.length; i < total; i++) {
		const type = typeChecks[i](url);
		if (type) return type;
	}
	const normalizedExt = normalizeExtension(getExtension(url));
	let mime = "video/mp4";
	if (normalizedExt) {
		if (~[
			"mp4",
			"m4v",
			"ogg",
			"ogv",
			"webm",
			"mpeg"
		].indexOf(normalizedExt)) mime = `video/${normalizedExt}`;
		else if ("mov" === normalizedExt) mime = "video/quicktime";
		else if (~[
			"mp3",
			"oga",
			"wav",
			"mid",
			"midi"
		].indexOf(normalizedExt)) mime = `audio/${normalizedExt}`;
	}
	return mime;
}
/**
* Get media file extension from URL
*
* @param {String} url
* @return {String}
*/
function getExtension(url) {
	if (typeof url !== "string") throw new Error("`url` argument must be a string");
	const baseName = url.split("?")[0].split("\\").pop().split("/").pop();
	return ~baseName.indexOf(".") ? baseName.substring(baseName.lastIndexOf(".") + 1) : "";
}
/**
* Get standard extension of a media file
*
* @param {String} extension
* @return {String}
*/
function normalizeExtension(extension) {
	if (typeof extension !== "string") throw new Error("`extension` argument must be a string");
	switch (extension) {
		case "mp4":
		case "m4v": return "mp4";
		case "webm":
		case "webma":
		case "webmv": return "webm";
		case "ogg":
		case "oga":
		case "ogv": return "ogg";
		default: return extension;
	}
}
mejs.Utils = mejs.Utils || {};
mejs.Utils.typeChecks = typeChecks;
mejs.Utils.absolutizeUrl = absolutizeUrl;
mejs.Utils.formatType = formatType;
mejs.Utils.getMimeFromType = getMimeFromType;
mejs.Utils.getTypeFromFile = getTypeFromFile;
mejs.Utils.getExtension = getExtension;
mejs.Utils.normalizeExtension = normalizeExtension;
// src/js/core/renderer.js
/**
*
* Class to manage renderer selection and addition.
* @class Renderer
*/
var Renderer = class {
	constructor() {
		this.renderers = {};
		this.order = [];
	}
	/**
	* Register a new renderer.
	*
	* @param {Object} renderer - An object with all the rendered information (name REQUIRED)
	* @method add
	*/
	add(renderer) {
		if (renderer.name === void 0) throw new TypeError("renderer must contain at least `name` property");
		this.renderers[renderer.name] = renderer;
		this.order.push(renderer.name);
	}
	/**
	* Iterate a list of renderers to determine which one should the player use.
	*
	* @param {Object[]} mediaFiles - A list of source and type obtained from video/audio/source tags: [{src:'',type:''}]
	* @param {?String[]} renderers - Optional list of pre-selected renderers
	* @return {?Object} The renderer's name and source selected
	* @method select
	*/
	select(mediaFiles, renderers = []) {
		const renderersLength = renderers.length;
		renderers = renderers.length ? renderers : this.order;
		if (!renderersLength) {
			const rendererIndicator = [/^(html5|native)/i, /iframe$/i], rendererRanking = (renderer) => {
				for (let i = 0, total = rendererIndicator.length; i < total; i++) if (rendererIndicator[i].test(renderer)) return i;
				return rendererIndicator.length;
			};
			renderers.sort((a, b) => {
				return rendererRanking(a) - rendererRanking(b);
			});
		}
		for (let i = 0, total = renderers.length; i < total; i++) {
			const key = renderers[i], renderer = this.renderers[key];
			if (renderer !== null && renderer !== void 0) {
				for (let j = 0, jl = mediaFiles.length; j < jl; j++) if (typeof renderer.canPlayType === "function" && typeof mediaFiles[j].type === "string" && renderer.canPlayType(mediaFiles[j].type)) return {
					rendererName: renderer.name,
					src: mediaFiles[j].src
				};
			}
		}
		return null;
	}
	set order(order) {
		if (!Array.isArray(order)) throw new TypeError("order must be an array of strings.");
		this._order = order;
	}
	set renderers(renderers) {
		if (renderers !== null && typeof renderers !== "object") throw new TypeError("renderers must be an array of objects.");
		this._renderers = renderers;
	}
	get renderers() {
		return this._renderers;
	}
	get order() {
		return this._order;
	}
};
var renderer = new Renderer();
mejs.Renderers = renderer;
// src/js/utils/dom.js
/**
* Most of the methods have been borrowed/adapted from https://plainjs.com/javascript,
* except fadeIn/fadeOut (from https://github.com/DimitriMikadze/vanilla-helpers/blob/master/js/vanillaHelpers.js)
*/
var import_document = /* @__PURE__ */ __toESM(require_document());
function loadScript(url) {
	return new Promise((resolve, reject) => {
		const script = import_document.default.createElement("script");
		script.src = url;
		script.async = true;
		script.onload = () => {
			script.remove();
			resolve();
		};
		script.onerror = () => {
			script.remove();
			reject();
		};
		import_document.default.head.appendChild(script);
	});
}
function offset(el) {
	var rect = el.getBoundingClientRect(), scrollLeft = import_window.default.pageXOffset || import_document.default.documentElement.scrollLeft, scrollTop = import_window.default.pageYOffset || import_document.default.documentElement.scrollTop;
	return {
		top: rect.top + scrollTop,
		left: rect.left + scrollLeft
	};
}
var hasClassMethod;
var addClassMethod;
var removeClassMethod;
if ("classList" in import_document.default.documentElement) {
	hasClassMethod = (el, className) => el.classList !== void 0 && el.classList.contains(className);
	addClassMethod = (el, className) => el.classList.add(className);
	removeClassMethod = (el, className) => el.classList.remove(className);
} else {
	hasClassMethod = (el, className) => new RegExp("\\b" + className + "\\b").test(el.className);
	addClassMethod = (el, className) => {
		if (!hasClass(el, className)) el.className += " " + className;
	};
	removeClassMethod = (el, className) => {
		el.className = el.className.replace(new RegExp("\\b" + className + "\\b", "g"), "");
	};
}
var hasClass = hasClassMethod;
var addClass = addClassMethod;
var removeClass = removeClassMethod;
function toggleClass(el, className) {
	hasClass(el, className) ? removeClass(el, className) : addClass(el, className);
}
function fadeOut(el, duration = 400, callback) {
	if (!el.style.opacity) el.style.opacity = 1;
	let start = null;
	import_window.default.requestAnimationFrame(function animate(timestamp) {
		start = start || timestamp;
		const progress = timestamp - start;
		const opacity = parseFloat(1 - progress / duration, 2);
		el.style.opacity = opacity < 0 ? 0 : opacity;
		if (progress > duration) {
			if (callback && typeof callback === "function") callback();
		} else import_window.default.requestAnimationFrame(animate);
	});
}
function fadeIn(el, duration = 400, callback) {
	if (!el.style.opacity) el.style.opacity = 0;
	let start = null;
	import_window.default.requestAnimationFrame(function animate(timestamp) {
		start = start || timestamp;
		const progress = timestamp - start;
		const opacity = parseFloat(progress / duration, 2);
		el.style.opacity = opacity > 1 ? 1 : opacity;
		if (progress > duration) {
			if (callback && typeof callback === "function") callback();
		} else import_window.default.requestAnimationFrame(animate);
	});
}
function siblings(el, filter) {
	const siblings = [];
	el = el.parentNode.firstChild;
	do
		if (!filter || filter(el)) siblings.push(el);
	while (el = el.nextSibling);
	return siblings;
}
function visible(elem) {
	if (elem.getClientRects !== void 0 && elem.getClientRects === "function") return !!(elem.offsetWidth || elem.offsetHeight || elem.getClientRects().length);
	return !!(elem.offsetWidth || elem.offsetHeight);
}
function ajax(url, dataType, success, error) {
	const xhr = import_window.default.XMLHttpRequest ? new XMLHttpRequest() : new ActiveXObject("Microsoft.XMLHTTP");
	let type = "application/x-www-form-urlencoded; charset=UTF-8", completed = false, accept = "*/".concat("*");
	switch (dataType) {
		case "text":
			type = "text/plain";
			break;
		case "json":
			type = "application/json, text/javascript";
			break;
		case "html":
			type = "text/html";
			break;
		case "xml": type = "application/xml, text/xml";
	}
	if (type !== "application/x-www-form-urlencoded") accept = `${type}, */*; q=0.01`;
	if (xhr) {
		xhr.open("GET", url, true);
		xhr.setRequestHeader("Accept", accept);
		xhr.onreadystatechange = function() {
			if (completed) return;
			if (xhr.readyState === 4) {
				if (xhr.status === 200) {
					completed = true;
					let data;
					switch (dataType) {
						case "json":
							data = JSON.parse(xhr.responseText);
							break;
						case "xml":
							data = xhr.responseXML;
							break;
						default: data = xhr.responseText;
					}
					success(data);
				} else if (typeof error === "function") error(xhr.status);
			}
		};
		xhr.send();
	}
}
mejs.Utils = mejs.Utils || {};
mejs.Utils.offset = offset;
mejs.Utils.hasClass = hasClass;
mejs.Utils.addClass = addClass;
mejs.Utils.removeClass = removeClass;
mejs.Utils.toggleClass = toggleClass;
mejs.Utils.fadeIn = fadeIn;
mejs.Utils.fadeOut = fadeOut;
mejs.Utils.siblings = siblings;
mejs.Utils.visible = visible;
mejs.Utils.ajax = ajax;
mejs.Utils.loadScript = loadScript;
export { isString as _, loadScript as a, require_window as b, renderer as c, getTypeFromFile as d, typeChecks as f, isObjectEmpty as g, isNodeAfter as h, hasClass as i, absolutizeUrl as l, escapeHTML as m, fadeIn as n, removeClass as o, createEvent as p, fadeOut as r, visible as s, addClass as t, formatType as u, splitEvents as v, mejs as y };
