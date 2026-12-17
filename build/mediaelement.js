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
// node_modules/promise-polyfill/src/finally.js
var import_document = /* @__PURE__ */ __toESM(require_document());
/**
* @this {Promise}
*/
function finallyConstructor(callback) {
	var constructor = this.constructor;
	return this.then(function(value) {
		return constructor.resolve(callback()).then(function() {
			return value;
		});
	}, function(reason) {
		return constructor.resolve(callback()).then(function() {
			return constructor.reject(reason);
		});
	});
}
// node_modules/promise-polyfill/src/allSettled.js
function allSettled(arr) {
	return new this(function(resolve, reject) {
		if (!(arr && typeof arr.length !== "undefined")) return reject(/* @__PURE__ */ new TypeError(typeof arr + " " + arr + " is not iterable(cannot read property Symbol(Symbol.iterator))"));
		var args = Array.prototype.slice.call(arr);
		if (args.length === 0) return resolve([]);
		var remaining = args.length;
		function res(i, val) {
			if (val && (typeof val === "object" || typeof val === "function")) {
				var then = val.then;
				if (typeof then === "function") {
					then.call(val, function(val) {
						res(i, val);
					}, function(e) {
						args[i] = {
							status: "rejected",
							reason: e
						};
						if (--remaining === 0) resolve(args);
					});
					return;
				}
			}
			args[i] = {
				status: "fulfilled",
				value: val
			};
			if (--remaining === 0) resolve(args);
		}
		for (var i = 0; i < args.length; i++) res(i, args[i]);
	});
}
// node_modules/promise-polyfill/src/any.js
/**
* @constructor
*/
function AggregateError(errors, message) {
	this.name = "AggregateError", this.errors = errors;
	this.message = message || "";
}
AggregateError.prototype = Error.prototype;
function any(arr) {
	var P = this;
	return new P(function(resolve, reject) {
		if (!(arr && typeof arr.length !== "undefined")) return reject(/* @__PURE__ */ new TypeError("Promise.any accepts an array"));
		var args = Array.prototype.slice.call(arr);
		if (args.length === 0) return reject();
		var rejectionReasons = [];
		for (var i = 0; i < args.length; i++) try {
			P.resolve(args[i]).then(resolve).catch(function(error) {
				rejectionReasons.push(error);
				if (rejectionReasons.length === args.length) reject(new AggregateError(rejectionReasons, "All promises were rejected"));
			});
		} catch (ex) {
			reject(ex);
		}
	});
}
// node_modules/promise-polyfill/src/index.js
var setTimeoutFunc = setTimeout;
function isArray(x) {
	return Boolean(x && typeof x.length !== "undefined");
}
function noop() {}
function bind(fn, thisArg) {
	return function() {
		fn.apply(thisArg, arguments);
	};
}
/**
* @constructor
* @param {Function} fn
*/
function Promise$1(fn) {
	if (!(this instanceof Promise$1)) throw new TypeError("Promises must be constructed via new");
	if (typeof fn !== "function") throw new TypeError("not a function");
	/** @type {!number} */
	this._state = 0;
	/** @type {!boolean} */
	this._handled = false;
	/** @type {Promise|undefined} */
	this._value = void 0;
	/** @type {!Array<!Function>} */
	this._deferreds = [];
	doResolve(fn, this);
}
function handle(self, deferred) {
	while (self._state === 3) self = self._value;
	if (self._state === 0) {
		self._deferreds.push(deferred);
		return;
	}
	self._handled = true;
	Promise$1._immediateFn(function() {
		var cb = self._state === 1 ? deferred.onFulfilled : deferred.onRejected;
		if (cb === null) {
			(self._state === 1 ? resolve : reject)(deferred.promise, self._value);
			return;
		}
		var ret;
		try {
			ret = cb(self._value);
		} catch (e) {
			reject(deferred.promise, e);
			return;
		}
		resolve(deferred.promise, ret);
	});
}
function resolve(self, newValue) {
	try {
		if (newValue === self) throw new TypeError("A promise cannot be resolved with itself.");
		if (newValue && (typeof newValue === "object" || typeof newValue === "function")) {
			var then = newValue.then;
			if (newValue instanceof Promise$1) {
				self._state = 3;
				self._value = newValue;
				finale(self);
				return;
			} else if (typeof then === "function") {
				doResolve(bind(then, newValue), self);
				return;
			}
		}
		self._state = 1;
		self._value = newValue;
		finale(self);
	} catch (e) {
		reject(self, e);
	}
}
function reject(self, newValue) {
	self._state = 2;
	self._value = newValue;
	finale(self);
}
function finale(self) {
	if (self._state === 2 && self._deferreds.length === 0) Promise$1._immediateFn(function() {
		if (!self._handled) Promise$1._unhandledRejectionFn(self._value);
	});
	for (var i = 0, len = self._deferreds.length; i < len; i++) handle(self, self._deferreds[i]);
	self._deferreds = null;
}
/**
* @constructor
*/
function Handler(onFulfilled, onRejected, promise) {
	this.onFulfilled = typeof onFulfilled === "function" ? onFulfilled : null;
	this.onRejected = typeof onRejected === "function" ? onRejected : null;
	this.promise = promise;
}
/**
* Take a potentially misbehaving resolver function and make sure
* onFulfilled and onRejected are only called once.
*
* Makes no guarantees about asynchrony.
*/
function doResolve(fn, self) {
	var done = false;
	try {
		fn(function(value) {
			if (done) return;
			done = true;
			resolve(self, value);
		}, function(reason) {
			if (done) return;
			done = true;
			reject(self, reason);
		});
	} catch (ex) {
		if (done) return;
		done = true;
		reject(self, ex);
	}
}
Promise$1.prototype["catch"] = function(onRejected) {
	return this.then(null, onRejected);
};
Promise$1.prototype.then = function(onFulfilled, onRejected) {
	var prom = new this.constructor(noop);
	handle(this, new Handler(onFulfilled, onRejected, prom));
	return prom;
};
Promise$1.prototype["finally"] = finallyConstructor;
Promise$1.all = function(arr) {
	return new Promise$1(function(resolve, reject) {
		if (!isArray(arr)) return reject(/* @__PURE__ */ new TypeError("Promise.all accepts an array"));
		var args = Array.prototype.slice.call(arr);
		if (args.length === 0) return resolve([]);
		var remaining = args.length;
		function res(i, val) {
			try {
				if (val && (typeof val === "object" || typeof val === "function")) {
					var then = val.then;
					if (typeof then === "function") {
						then.call(val, function(val) {
							res(i, val);
						}, reject);
						return;
					}
				}
				args[i] = val;
				if (--remaining === 0) resolve(args);
			} catch (ex) {
				reject(ex);
			}
		}
		for (var i = 0; i < args.length; i++) res(i, args[i]);
	});
};
Promise$1.any = any;
Promise$1.allSettled = allSettled;
Promise$1.resolve = function(value) {
	if (value && typeof value === "object" && value.constructor === Promise$1) return value;
	return new Promise$1(function(resolve) {
		resolve(value);
	});
};
Promise$1.reject = function(value) {
	return new Promise$1(function(resolve, reject) {
		reject(value);
	});
};
Promise$1.race = function(arr) {
	return new Promise$1(function(resolve, reject) {
		if (!isArray(arr)) return reject(/* @__PURE__ */ new TypeError("Promise.race accepts an array"));
		for (var i = 0, len = arr.length; i < len; i++) Promise$1.resolve(arr[i]).then(resolve, reject);
	});
};
Promise$1._immediateFn = typeof setImmediate === "function" && function(fn) {
	setImmediate(fn);
} || function(fn) {
	setTimeoutFunc(fn, 0);
};
Promise$1._unhandledRejectionFn = function _unhandledRejectionFn(err) {
	if (typeof console !== "undefined" && console) console.warn("Possible Unhandled Promise Rejection:", err);
};
/*! svg4everybody v2.1.9 | github.com/jonathantneal/svg4everybody */
// src/js/utils/polyfill.js
var import_svg4everybody = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module, this$1) => {
	var define;
	(function(root, factory) {
		"function" == typeof define && define.amd ? define([], function() {
			return root.svg4everybody = factory();
		}) : "object" == typeof module && module.exports ? module.exports = factory() : root.svg4everybody = factory();
	})(this$1, function() {
		function embed(parent, svg, target) {
			if (target) {
				var fragment = document.createDocumentFragment(), viewBox = !svg.hasAttribute("viewBox") && target.getAttribute("viewBox");
				viewBox && svg.setAttribute("viewBox", viewBox);
				for (var clone = target.cloneNode(!0); clone.childNodes.length;) fragment.appendChild(clone.firstChild);
				parent.appendChild(fragment);
			}
		}
		function loadreadystatechange(xhr) {
			xhr.onreadystatechange = function() {
				if (4 === xhr.readyState) {
					var cachedDocument = xhr._cachedDocument;
					cachedDocument || (cachedDocument = xhr._cachedDocument = document.implementation.createHTMLDocument(""), cachedDocument.body.innerHTML = xhr.responseText, xhr._cachedTarget = {}), xhr._embeds.splice(0).map(function(item) {
						var target = xhr._cachedTarget[item.id];
						target || (target = xhr._cachedTarget[item.id] = cachedDocument.getElementById(item.id)), embed(item.parent, item.svg, target);
					});
				}
			}, xhr.onreadystatechange();
		}
		function svg4everybody(rawopts) {
			function oninterval() {
				for (var index = 0; index < uses.length;) {
					var use = uses[index], parent = use.parentNode, svg = getSVGAncestor(parent), src = use.getAttribute("xlink:href") || use.getAttribute("href");
					if (!src && opts.attributeName && (src = use.getAttribute(opts.attributeName)), svg && src) {
						if (polyfill) {
							if (!opts.validate || opts.validate(src, svg, use)) {
								parent.removeChild(use);
								var srcSplit = src.split("#"), url = srcSplit.shift(), id = srcSplit.join("#");
								if (url.length) {
									var xhr = requests[url];
									xhr || (xhr = requests[url] = new XMLHttpRequest(), xhr.open("GET", url), xhr.send(), xhr._embeds = []), xhr._embeds.push({
										parent,
										svg,
										id
									}), loadreadystatechange(xhr);
								} else embed(parent, svg, document.getElementById(id));
							} else ++index, ++numberOfSvgUseElementsToBypass;
						}
					} else ++index;
				}
				(!uses.length || uses.length - numberOfSvgUseElementsToBypass > 0) && requestAnimationFrame(oninterval, 67);
			}
			var polyfill, opts = Object(rawopts), newerIEUA = /\bTrident\/[567]\b|\bMSIE (?:9|10)\.0\b/, webkitUA = /\bAppleWebKit\/(\d+)\b/, olderEdgeUA = /\bEdge\/12\.(\d+)\b/, edgeUA = /\bEdge\/.(\d+)\b/, inIframe = window.top !== window.self;
			polyfill = "polyfill" in opts ? opts.polyfill : newerIEUA.test(navigator.userAgent) || (navigator.userAgent.match(olderEdgeUA) || [])[1] < 10547 || (navigator.userAgent.match(webkitUA) || [])[1] < 537 || edgeUA.test(navigator.userAgent) && inIframe;
			var requests = {}, requestAnimationFrame = window.requestAnimationFrame || setTimeout, uses = document.getElementsByTagName("use"), numberOfSvgUseElementsToBypass = 0;
			polyfill && oninterval();
		}
		function getSVGAncestor(node) {
			for (var svg = node; "svg" !== svg.nodeName.toLowerCase() && (svg = svg.parentNode););
			return svg;
		}
		return svg4everybody;
	});
})))());
/**
* Polyfill
*
* Mimics the missing methods like Object.assign, CustomEvent, etc., as a way to avoid including the whole list
* of polyfills provided by Babel.
*/
(function(arr) {
	arr.forEach(function(item) {
		if (Object.prototype.hasOwnProperty.call(item, "remove")) return;
		Object.defineProperty(item, "remove", {
			configurable: true,
			enumerable: true,
			writable: true,
			value: function remove() {
				this.parentNode.removeChild(this);
			}
		});
	});
})([
	Element.prototype,
	CharacterData.prototype,
	DocumentType.prototype
]);
(function() {
	if (typeof window.CustomEvent === "function") return false;
	function CustomEvent(event, params) {
		params = params || {
			bubbles: false,
			cancelable: false,
			detail: void 0
		};
		const evt = import_document.default.createEvent("CustomEvent");
		evt.initCustomEvent(event, params.bubbles, params.cancelable, params.detail);
		return evt;
	}
	CustomEvent.prototype = window.Event.prototype;
	window.CustomEvent = CustomEvent;
})();
if (typeof Object.assign !== "function") Object.assign = function(target) {
	if (target === null || target === void 0) throw new TypeError("Cannot convert undefined or null to object");
	const to = Object(target);
	for (let index = 1, total = arguments.length; index < total; index++) {
		const nextSource = arguments[index];
		if (nextSource !== null) {
			for (const nextKey in nextSource) if (Object.prototype.hasOwnProperty.call(nextSource, nextKey)) to[nextKey] = nextSource[nextKey];
		}
	}
	return to;
};
if (!String.prototype.startsWith) String.prototype.startsWith = function(searchString, position) {
	position = position || 0;
	return this.substr(position, searchString.length) === searchString;
};
if (!Element.prototype.matches) Element.prototype.matches = Element.prototype.matchesSelector || Element.prototype.mozMatchesSelector || Element.prototype.msMatchesSelector || Element.prototype.oMatchesSelector || Element.prototype.webkitMatchesSelector || function(s) {
	let matches = (this.document || this.ownerDocument).querySelectorAll(s), i = matches.length - 1;
	while (--i >= 0 && matches.item(i) !== this);
	return i > -1;
};
if (window.Element && !Element.prototype.closest) Element.prototype.closest = function(s) {
	let matches = (this.document || this.ownerDocument).querySelectorAll(s), i, el = this;
	do {
		i = matches.length;
		while (--i >= 0 && matches.item(i) !== el);
	} while (i < 0 && (el = el.parentElement));
	return el;
};
(function() {
	let lastTime = 0;
	const vendors = [
		"ms",
		"moz",
		"webkit",
		"o"
	];
	for (let x = 0; x < vendors.length && !window.requestAnimationFrame; ++x) {
		window.requestAnimationFrame = window[vendors[x] + "RequestAnimationFrame"];
		window.cancelAnimationFrame = window[vendors[x] + "CancelAnimationFrame"] || window[vendors[x] + "CancelRequestAnimationFrame"];
	}
	if (!window.requestAnimationFrame) window.requestAnimationFrame = function(callback) {
		const currTime = (/* @__PURE__ */ new Date()).getTime();
		const timeToCall = Math.max(0, 16 - (currTime - lastTime));
		const id = window.setTimeout(function() {
			callback(currTime + timeToCall);
		}, timeToCall);
		lastTime = currTime + timeToCall;
		return id;
	};
	if (!window.cancelAnimationFrame) window.cancelAnimationFrame = function(id) {
		clearTimeout(id);
	};
})();
if (/firefox/i.test(navigator.userAgent)) {
	var getComputedStyle = window.getComputedStyle;
	window.getComputedStyle = (el, pseudoEl) => {
		const t = getComputedStyle(el, pseudoEl);
		return t === null ? { getPropertyValue: function() {} } : t;
	};
}
if (!window.Promise) window.Promise = Promise$1;
(0, import_svg4everybody.default)();
(function(constructor) {
	if (constructor && constructor.prototype && constructor.prototype.children === null) Object.defineProperty(constructor.prototype, "children", { get: function() {
		let i = 0, node, nodes = this.childNodes, children = [];
		while (node = nodes[i++]) if (node.nodeType === 1) children.push(node);
		return children;
	} });
})(window.Node || window.Element);
