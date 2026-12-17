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
(function() {
	// \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") {
			for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
				desc = __getOwnPropDesc(from, key);
				__defProp(to, key, {
					get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
					enumerable: !desc || desc.enumerable
				});
			}
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));
	// __vite-browser-external
	var require___vite_browser_external = /* @__PURE__ */ __commonJSMin(((exports, module) => {
		module.exports = {};
	}));
	// node_modules/promise-polyfill/src/finally.js
	var import_document = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
		var topLevel = typeof global !== "undefined" ? global : typeof window !== "undefined" ? window : {};
		var minDoc = require___vite_browser_external();
		var doccy;
		if (typeof document !== "undefined") doccy = document;
		else {
			doccy = topLevel["__GLOBAL_DOCUMENT_CACHE@4"];
			if (!doccy) doccy = topLevel["__GLOBAL_DOCUMENT_CACHE@4"] = minDoc;
		}
		module.exports = doccy;
	})))());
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
		var getComputedStyle$1 = window.getComputedStyle;
		window.getComputedStyle = (el, pseudoEl) => {
			const t = getComputedStyle$1(el, pseudoEl);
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
	// src/js/core/mejs.js
	var import_window = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
		var win;
		if (typeof window !== "undefined") win = window;
		else if (typeof global !== "undefined") win = global;
		else if (typeof self !== "undefined") win = self;
		else win = {};
		module.exports = win;
	})))());
	var mejs$1 = {};
	mejs$1.version = "7.1.0";
	mejs$1.html5media = {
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
	import_window.default.mejs = mejs$1;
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
	mejs$1.Utils = mejs$1.Utils || {};
	mejs$1.Utils.escapeHTML = escapeHTML;
	mejs$1.Utils.debounce = debounce;
	mejs$1.Utils.isObjectEmpty = isObjectEmpty;
	mejs$1.Utils.splitEvents = splitEvents;
	mejs$1.Utils.createEvent = createEvent;
	mejs$1.Utils.isNodeAfter = isNodeAfter;
	mejs$1.Utils.isString = isString;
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
	mejs$1.Utils = mejs$1.Utils || {};
	mejs$1.Utils.typeChecks = typeChecks;
	mejs$1.Utils.absolutizeUrl = absolutizeUrl;
	mejs$1.Utils.formatType = formatType;
	mejs$1.Utils.getMimeFromType = getMimeFromType;
	mejs$1.Utils.getTypeFromFile = getTypeFromFile;
	mejs$1.Utils.getExtension = getExtension;
	mejs$1.Utils.normalizeExtension = normalizeExtension;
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
	mejs$1.Renderers = renderer;
	// src/js/utils/constants.js
	var NAV = import_window.default.navigator;
	var UA = NAV.userAgent.toLowerCase();
	var IS_IPAD = /ipad/i.test(UA) && !import_window.default.MSStream;
	var IS_IPHONE = /iphone/i.test(UA) && !import_window.default.MSStream;
	var IS_IPOD = /ipod/i.test(UA) && !import_window.default.MSStream;
	var IS_IOS = iOS();
	function iOS() {
		return [
			"iPad Simulator",
			"iPhone Simulator",
			"iPod Simulator",
			"iPad",
			"iPhone",
			"iPod"
		].includes(navigator.platform) || navigator.userAgent.includes("Mac") && "ontouchend" in import_document.default;
	}
	function isTouchDevice() {
		return "ontouchstart" in import_window.default || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
	}
	var IS_ANDROID = /android/i.test(UA);
	var IS_IE = /(trident|microsoft)/i.test(NAV.appName);
	var IS_EDGE = "msLaunchUri" in NAV && !("documentMode" in import_document.default);
	var IS_CHROME = /chrome/i.test(UA);
	var IS_FIREFOX = /firefox/i.test(UA);
	var IS_SAFARI = /safari/i.test(UA) && !IS_CHROME;
	var IS_STOCK_ANDROID = /^mozilla\/\d+\.\d+\s\(linux;\su;/i.test(UA);
	var HAS_MSE = "MediaSource" in import_window.default;
	var SUPPORT_PASSIVE_EVENT = (() => {
		let supportsPassive = false;
		try {
			const opts = Object.defineProperty({}, "passive", { get: function() {
				supportsPassive = true;
				return true;
			} });
			import_window.default.addEventListener("test", null, opts);
		} catch (e) {}
		return supportsPassive;
	})();
	var html5Elements = [
		"source",
		"track",
		"audio",
		"video"
	];
	var video;
	for (let i = 0, total = html5Elements.length; i < total; i++) video = import_document.default.createElement(html5Elements[i]);
	var SUPPORTS_NATIVE_HLS = IS_SAFARI || IS_IE && /edge/i.test(UA);
	var hasiOSFullScreen = video.webkitEnterFullscreen !== void 0;
	var hasNativeFullscreen = video.requestFullscreen !== void 0;
	if (hasiOSFullScreen && /mac os x 10_5/i.test(UA)) {
		hasNativeFullscreen = false;
		hasiOSFullScreen = false;
	}
	var hasWebkitNativeFullScreen = video.webkitRequestFullScreen !== void 0;
	var hasMozNativeFullScreen = video.mozRequestFullScreen !== void 0;
	var hasMsNativeFullScreen = video.msRequestFullscreen !== void 0;
	var hasTrueNativeFullScreen = hasWebkitNativeFullScreen || hasMozNativeFullScreen || hasMsNativeFullScreen;
	var nativeFullScreenEnabled = hasTrueNativeFullScreen;
	var fullScreenEventName = "";
	var isFullScreen;
	var requestFullScreen;
	var cancelFullScreen;
	if (hasMozNativeFullScreen) nativeFullScreenEnabled = import_document.default.mozFullScreenEnabled;
	else if (hasMsNativeFullScreen) nativeFullScreenEnabled = import_document.default.msFullscreenEnabled;
	if (IS_CHROME) hasiOSFullScreen = false;
	if (hasTrueNativeFullScreen) {
		if (hasWebkitNativeFullScreen) fullScreenEventName = "webkitfullscreenchange";
		else if (hasMozNativeFullScreen) fullScreenEventName = "fullscreenchange";
		else if (hasMsNativeFullScreen) fullScreenEventName = "MSFullscreenChange";
		isFullScreen = () => {
			if (hasMozNativeFullScreen) return import_document.default.mozFullScreen;
			else if (hasWebkitNativeFullScreen) return import_document.default.webkitIsFullScreen;
			else if (hasMsNativeFullScreen) return import_document.default.msFullscreenElement !== null;
		};
		requestFullScreen = (el) => {
			if (hasWebkitNativeFullScreen) el.webkitRequestFullScreen();
			else if (hasMozNativeFullScreen) el.mozRequestFullScreen();
			else if (hasMsNativeFullScreen) el.msRequestFullscreen();
		};
		cancelFullScreen = () => {
			if (hasWebkitNativeFullScreen) import_document.default.webkitCancelFullScreen();
			else if (hasMozNativeFullScreen) import_document.default.mozCancelFullScreen();
			else if (hasMsNativeFullScreen) import_document.default.msExitFullscreen();
		};
	}
	var HAS_NATIVE_FULLSCREEN = hasNativeFullscreen;
	var HAS_WEBKIT_NATIVE_FULLSCREEN = hasWebkitNativeFullScreen;
	var HAS_MOZ_NATIVE_FULLSCREEN = hasMozNativeFullScreen;
	var HAS_MS_NATIVE_FULLSCREEN = hasMsNativeFullScreen;
	var HAS_IOS_FULLSCREEN = hasiOSFullScreen;
	var HAS_TRUE_NATIVE_FULLSCREEN = hasTrueNativeFullScreen;
	var HAS_NATIVE_FULLSCREEN_ENABLED = nativeFullScreenEnabled;
	var FULLSCREEN_EVENT_NAME = fullScreenEventName;
	mejs$1.Features = mejs$1.Features || {};
	mejs$1.Features.isiPad = IS_IPAD;
	mejs$1.Features.isiPod = IS_IPOD;
	mejs$1.Features.isiPhone = IS_IPHONE;
	mejs$1.Features.isiOS = mejs$1.Features.isiPhone || mejs$1.Features.isiPad;
	mejs$1.Features.isAndroid = IS_ANDROID;
	mejs$1.Features.isIE = IS_IE;
	mejs$1.Features.isEdge = IS_EDGE;
	mejs$1.Features.isChrome = IS_CHROME;
	mejs$1.Features.isFirefox = IS_FIREFOX;
	mejs$1.Features.isSafari = IS_SAFARI;
	mejs$1.Features.isStockAndroid = IS_STOCK_ANDROID;
	mejs$1.Features.hasMSE = HAS_MSE;
	mejs$1.Features.supportsNativeHLS = SUPPORTS_NATIVE_HLS;
	mejs$1.Features.supportsPointerEvents = true;
	mejs$1.Features.supportsPassiveEvent = SUPPORT_PASSIVE_EVENT;
	mejs$1.Features.hasiOSFullScreen = HAS_IOS_FULLSCREEN;
	mejs$1.Features.hasNativeFullscreen = HAS_NATIVE_FULLSCREEN;
	mejs$1.Features.hasWebkitNativeFullScreen = HAS_WEBKIT_NATIVE_FULLSCREEN;
	mejs$1.Features.hasMozNativeFullScreen = HAS_MOZ_NATIVE_FULLSCREEN;
	mejs$1.Features.hasMsNativeFullScreen = HAS_MS_NATIVE_FULLSCREEN;
	mejs$1.Features.hasTrueNativeFullScreen = HAS_TRUE_NATIVE_FULLSCREEN;
	mejs$1.Features.nativeFullScreenEnabled = HAS_NATIVE_FULLSCREEN_ENABLED;
	mejs$1.Features.fullScreenEventName = FULLSCREEN_EVENT_NAME;
	mejs$1.Features.isFullScreen = isFullScreen;
	mejs$1.Features.requestFullScreen = requestFullScreen;
	mejs$1.Features.cancelFullScreen = cancelFullScreen;
	// src/js/core/mediaelement.js
	/**
	* Media Core
	*
	* This class is the foundation to create/render different media formats.
	* @class MediaElement
	*/
	var MediaElement = class {
		/**
		*
		* @param {String|Node} idOrNode
		* @param {Object} options
		* @param {Object[]} sources
		* @returns {Element|*}
		*/
		constructor(idOrNode, options, sources) {
			const t = this;
			sources = Array.isArray(sources) ? sources : null;
			t.defaults = {
				/**
				* List of the renderers to use
				* @type {String[]}
				*/
				renderers: [],
				/**
				* Name of MediaElement container
				* @type {String}
				*/
				fakeNodeName: "div",
				/**
				* The path where the icon sprite is located
				* @type {String}
				*/
				iconSprite: "mejs-controls.svg"
			};
			options = Object.assign(t.defaults, options);
			t.mediaElement = import_document.default.createElement(options.fakeNodeName);
			let id = idOrNode, error = false;
			if (typeof idOrNode === "string") t.mediaElement.originalNode = import_document.default.getElementById(idOrNode);
			else {
				t.mediaElement.originalNode = idOrNode;
				id = idOrNode.id;
			}
			if (t.mediaElement.originalNode === void 0 || t.mediaElement.originalNode === null) return null;
			t.mediaElement.options = options;
			id = id || `mejs_${Math.random().toString().slice(2)}`;
			t.mediaElement.originalNode.setAttribute("id", `${id}_from_mejs`);
			const tagName = t.mediaElement.originalNode.tagName.toLowerCase();
			if (["video", "audio"].indexOf(tagName) > -1 && !t.mediaElement.originalNode.getAttribute("preload")) t.mediaElement.originalNode.setAttribute("preload", "none");
			t.mediaElement.originalNode.setAttribute("tabindex", -1);
			t.mediaElement.originalNode.parentNode.insertBefore(t.mediaElement, t.mediaElement.originalNode);
			t.mediaElement.appendChild(t.mediaElement.originalNode);
			/**
			* Convert a non-SSL URL to BLOB to avoid issues with regular media types playing under a SSL website
			* @see https://poodll.com/ios-10-and-html5-video-and-html5-audio-on-https-sites/
			* @private
			*/
			const processURL = (url, type) => {
				if (import_window.default.location.protocol === "https:" && url.indexOf("http:") === 0 && IS_IOS && mejs$1.html5media.mediaTypes.indexOf(type) > -1) {
					const xhr = new XMLHttpRequest();
					xhr.onreadystatechange = function() {
						if (this.readyState === 4 && this.status === 200) {
							const blobUrl = (import_window.default.URL || import_window.default.webkitURL).createObjectURL(this.response);
							t.mediaElement.originalNode.setAttribute("src", blobUrl);
							return blobUrl;
						}
						return url;
					};
					xhr.open("GET", url);
					xhr.responseType = "blob";
					xhr.send();
				}
				return url;
			};
			let mediaFiles;
			if (sources !== null) mediaFiles = sources;
			else if (t.mediaElement.originalNode !== null) {
				mediaFiles = [];
				switch (t.mediaElement.originalNode.nodeName.toLowerCase()) {
					case "iframe":
						mediaFiles.push({
							type: "",
							src: t.mediaElement.originalNode.getAttribute("src")
						});
						break;
					case "audio":
					case "video":
						const sources = t.mediaElement.originalNode.children.length, nodeSource = t.mediaElement.originalNode.getAttribute("src");
						if (nodeSource) {
							const type = formatType(nodeSource, t.mediaElement.originalNode.getAttribute("type"));
							mediaFiles.push({
								type,
								src: processURL(nodeSource, type)
							});
						}
						for (let i = 0; i < sources; i++) {
							const n = t.mediaElement.originalNode.children[i];
							if (n.tagName.toLowerCase() === "source") {
								const src = n.getAttribute("src"), type = formatType(src, n.getAttribute("type"));
								mediaFiles.push({
									type,
									src: processURL(src, type)
								});
							}
						}
				}
			}
			t.mediaElement.id = id;
			t.mediaElement.renderers = {};
			t.mediaElement.events = {};
			t.mediaElement.promises = [];
			t.mediaElement.renderer = null;
			t.mediaElement.rendererName = null;
			/**
			* Determine whether the renderer was found or not
			*
			* @public
			* @param {String} rendererName
			* @param {Object[]} mediaFiles
			* @return {Boolean}
			*/
			t.mediaElement.changeRenderer = (rendererName, mediaFiles) => {
				const t = this, media = Object.keys(mediaFiles[0]).length > 2 ? mediaFiles[0] : mediaFiles[0].src;
				if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null && t.mediaElement.renderer.name === rendererName) {
					t.mediaElement.renderer.pause();
					t.mediaElement.renderer.show();
					t.mediaElement.renderer.setSrc(media);
					return true;
				}
				if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null) {
					t.mediaElement.renderer.pause();
					t.mediaElement.renderer.hide();
				}
				let newRenderer = t.mediaElement.renderers[rendererName], newRendererType = null;
				if (newRenderer !== void 0 && newRenderer !== null) {
					newRenderer.show();
					newRenderer.setSrc(media);
					t.mediaElement.renderer = newRenderer;
					t.mediaElement.rendererName = rendererName;
					return true;
				}
				const rendererArray = t.mediaElement.options.renderers.length ? t.mediaElement.options.renderers : renderer.order;
				for (let i = 0, total = rendererArray.length; i < total; i++) {
					const index = rendererArray[i];
					if (index === rendererName) {
						newRendererType = renderer.renderers[index];
						const renderOptions = Object.assign(newRendererType.options, t.mediaElement.options);
						newRenderer = newRendererType.create(t.mediaElement, renderOptions, mediaFiles);
						newRenderer.name = rendererName;
						t.mediaElement.renderers[newRendererType.name] = newRenderer;
						t.mediaElement.renderer = newRenderer;
						t.mediaElement.rendererName = rendererName;
						newRenderer.show();
						return true;
					}
				}
				return false;
			};
			/**
			* Set the element dimensions based on selected renderer's setSize method
			*
			* @public
			* @param {Number} width
			* @param {Number} height
			*/
			t.mediaElement.setSize = (width, height) => {
				if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null) t.mediaElement.renderer.setSize(width, height);
			};
			/**
			*
			* @public
			* @param {String} message
			* @param {Object[]} urlList
			*/
			t.mediaElement.generateError = (message, urlList) => {
				message = message || "";
				urlList = Array.isArray(urlList) ? urlList : [];
				const event = createEvent("error", t.mediaElement);
				event.message = message;
				event.urls = urlList;
				t.mediaElement.dispatchEvent(event);
				error = true;
			};
			const props = mejs$1.html5media.properties, methods = mejs$1.html5media.methods, addProperty = (obj, name, onGet, onSet) => {
				let oldValue = obj[name];
				const getFn = () => onGet.apply(obj, [oldValue]), setFn = (newValue) => {
					oldValue = onSet.apply(obj, [newValue]);
					return oldValue;
				};
				Object.defineProperty(obj, name, {
					get: getFn,
					set: setFn
				});
			}, assignGettersSetters = (propName) => {
				if (propName !== "src") {
					const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`, getFn = () => t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null && typeof t.mediaElement.renderer[`get${capName}`] === "function" ? t.mediaElement.renderer[`get${capName}`]() : null, setFn = (value) => {
						if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null && typeof t.mediaElement.renderer[`set${capName}`] === "function") t.mediaElement.renderer[`set${capName}`](value);
					};
					addProperty(t.mediaElement, propName, getFn, setFn);
					t.mediaElement[`get${capName}`] = getFn;
					t.mediaElement[`set${capName}`] = setFn;
				}
			}, getSrc = () => t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null ? t.mediaElement.renderer.getSrc() : null, setSrc = (value) => {
				const mediaFiles = [];
				if (typeof value === "string") mediaFiles.push({
					src: value,
					type: value ? getTypeFromFile(value) : ""
				});
				else if (typeof value === "object" && value.src !== void 0) {
					const src = absolutizeUrl(value.src), type = value.type, media = Object.assign(value, {
						src,
						type: (type === "" || type === null || type === void 0) && src ? getTypeFromFile(src) : type
					});
					mediaFiles.push(media);
				} else if (Array.isArray(value)) for (let i = 0, total = value.length; i < total; i++) {
					const src = absolutizeUrl(value[i].src), type = value[i].type, media = Object.assign(value[i], {
						src,
						type: (type === "" || type === null || type === void 0) && src ? getTypeFromFile(src) : type
					});
					mediaFiles.push(media);
				}
				let renderInfo = renderer.select(mediaFiles, t.mediaElement.options.renderers.length ? t.mediaElement.options.renderers : []), event;
				if (!t.mediaElement.paused && !(t.mediaElement.src == null || t.mediaElement.src === "")) {
					t.mediaElement.pause();
					event = createEvent("pause", t.mediaElement);
					t.mediaElement.dispatchEvent(event);
				}
				t.mediaElement.originalNode.src = mediaFiles[0].src || "";
				if (renderInfo === null && mediaFiles[0].src) {
					t.mediaElement.generateError("No renderer found", mediaFiles);
					return;
				}
				return !(mediaFiles[0].src == null || mediaFiles[0].src === "") ? t.mediaElement.changeRenderer(renderInfo.rendererName, mediaFiles) : null;
			}, triggerAction = (methodName, args) => {
				try {
					if (methodName === "play" && (t.mediaElement.rendererName === "native_dash" || t.mediaElement.rendererName === "native_hls" || t.mediaElement.rendererName === "vimeo_iframe")) {
						const response = t.mediaElement.renderer[methodName](args);
						if (response && typeof response.then === "function") response.catch(() => {
							if (t.mediaElement.paused) setTimeout(() => {
								const tmpResponse = t.mediaElement.renderer.play();
								if (tmpResponse !== void 0) tmpResponse.catch(() => {
									if (!t.mediaElement.renderer.paused) t.mediaElement.renderer.pause();
								});
							}, 150);
						});
						return response;
					} else return t.mediaElement.renderer[methodName](args);
				} catch (e) {
					t.mediaElement.generateError(e, mediaFiles);
					throw e;
				}
			}, assignMethods = (methodName) => {
				t.mediaElement[methodName] = (...args) => {
					if (t.mediaElement.renderer !== void 0 && t.mediaElement.renderer !== null && typeof t.mediaElement.renderer[methodName] === "function") {
						if (t.mediaElement.promises.length) return Promise.all(t.mediaElement.promises).then(() => {
							return triggerAction(methodName, args);
						}).catch((e) => {
							t.mediaElement.generateError(e, mediaFiles);
							return Promise.reject(e);
						});
						else return triggerAction(methodName, args);
					}
					return null;
				};
			};
			addProperty(t.mediaElement, "src", getSrc, setSrc);
			t.mediaElement.getSrc = getSrc;
			t.mediaElement.setSrc = setSrc;
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			for (let i = 0, total = methods.length; i < total; i++) assignMethods(methods[i]);
			t.mediaElement.addEventListener = (eventName, callback) => {
				t.mediaElement.events[eventName] = t.mediaElement.events[eventName] || [];
				t.mediaElement.events[eventName].push(callback);
			};
			t.mediaElement.removeEventListener = (eventName, callback) => {
				if (!eventName) {
					t.mediaElement.events = {};
					return true;
				}
				const callbacks = t.mediaElement.events[eventName];
				if (!callbacks) return true;
				if (!callback) {
					t.mediaElement.events[eventName] = [];
					return true;
				}
				for (let i = 0; i < callbacks.length; i++) if (callbacks[i] === callback) {
					t.mediaElement.events[eventName].splice(i, 1);
					return true;
				}
				return false;
			};
			/**
			*
			* @param {Event} event
			*/
			t.mediaElement.dispatchEvent = (event) => {
				const callbacks = t.mediaElement.events[event.type];
				if (callbacks) for (let i = 0; i < callbacks.length; i++) callbacks[i].apply(null, [event]);
			};
			/**
			* Remove `mediaelement` completely and restore original media tag
			*/
			t.mediaElement.destroy = () => {
				const mediaElement = t.mediaElement.originalNode.cloneNode(true);
				const wrapper = t.mediaElement.parentElement;
				mediaElement.removeAttribute("id");
				mediaElement.remove();
				t.mediaElement.remove();
				wrapper.appendChild(mediaElement);
			};
			if (mediaFiles.length) t.mediaElement.src = mediaFiles;
			if (t.mediaElement.promises.length) Promise.all(t.mediaElement.promises).then(() => {
				if (t.mediaElement.options.success) t.mediaElement.options.success(t.mediaElement, t.mediaElement.originalNode);
			}).catch(() => {
				if (error && t.mediaElement.options.error) t.mediaElement.options.error(t.mediaElement, t.mediaElement.originalNode);
			});
			else {
				if (t.mediaElement.options.success) t.mediaElement.options.success(t.mediaElement, t.mediaElement.originalNode);
				if (error && t.mediaElement.options.error) t.mediaElement.options.error(t.mediaElement, t.mediaElement.originalNode);
			}
			return t.mediaElement;
		}
	};
	import_window.default.MediaElement = MediaElement;
	mejs$1.MediaElement = MediaElement;
	// src/js/languages/en.js
	/*!
	* This is a `i18n` language object.
	*
	* English; This can serve as a template for other languages to translate
	*
	* @author
	*   TBD
	*   Sascha Greuel (Twitter: @SoftCreatR)
	*
	* @see core/i18n.js
	*/
	var EN = {
		"mejs.plural-form": 1,
		"mejs.download-file": "Download File",
		"mejs.fullscreen": "Fullscreen",
		"mejs.play": "Play",
		"mejs.pause": "Pause",
		"mejs.time-slider": "Time Slider",
		"mejs.time-help-text": "Use Left/Right Arrow keys to advance one second, Up/Down arrows to advance ten seconds.",
		"mejs.live-broadcast": "Live Broadcast",
		"mejs.current": "Current time",
		"mejs.duration": "Total duration",
		"mejs.volume-help-text": "Use Up/Down Arrow keys to increase or decrease volume.",
		"mejs.unmute": "Unmute",
		"mejs.mute": "Mute",
		"mejs.volume-slider": "Volume Slider",
		"mejs.video-player": "Video Player",
		"mejs.audio-player": "Audio Player",
		"mejs.captions-subtitles": "Captions/Subtitles",
		"mejs.captions-chapters": "Chapters",
		"mejs.none": "None",
		"mejs.afrikaans": "Afrikaans",
		"mejs.albanian": "Albanian",
		"mejs.arabic": "Arabic",
		"mejs.belarusian": "Belarusian",
		"mejs.bulgarian": "Bulgarian",
		"mejs.catalan": "Catalan",
		"mejs.chinese": "Chinese",
		"mejs.chinese-simplified": "Chinese (Simplified)",
		"mejs.chinese-traditional": "Chinese (Traditional)",
		"mejs.croatian": "Croatian",
		"mejs.czech": "Czech",
		"mejs.danish": "Danish",
		"mejs.dutch": "Dutch",
		"mejs.english": "English",
		"mejs.estonian": "Estonian",
		"mejs.filipino": "Filipino",
		"mejs.finnish": "Finnish",
		"mejs.french": "French",
		"mejs.galician": "Galician",
		"mejs.german": "German",
		"mejs.greek": "Greek",
		"mejs.haitian-creole": "Haitian Creole",
		"mejs.hebrew": "Hebrew",
		"mejs.hindi": "Hindi",
		"mejs.hungarian": "Hungarian",
		"mejs.icelandic": "Icelandic",
		"mejs.indonesian": "Indonesian",
		"mejs.irish": "Irish",
		"mejs.italian": "Italian",
		"mejs.japanese": "Japanese",
		"mejs.korean": "Korean",
		"mejs.latvian": "Latvian",
		"mejs.lithuanian": "Lithuanian",
		"mejs.macedonian": "Macedonian",
		"mejs.malay": "Malay",
		"mejs.maltese": "Maltese",
		"mejs.norwegian": "Norwegian",
		"mejs.persian": "Persian",
		"mejs.polish": "Polish",
		"mejs.portuguese": "Portuguese",
		"mejs.romanian": "Romanian",
		"mejs.russian": "Russian",
		"mejs.serbian": "Serbian",
		"mejs.slovak": "Slovak",
		"mejs.slovenian": "Slovenian",
		"mejs.spanish": "Spanish",
		"mejs.swahili": "Swahili",
		"mejs.swedish": "Swedish",
		"mejs.tagalog": "Tagalog",
		"mejs.thai": "Thai",
		"mejs.turkish": "Turkish",
		"mejs.ukrainian": "Ukrainian",
		"mejs.vietnamese": "Vietnamese",
		"mejs.welsh": "Welsh",
		"mejs.yiddish": "Yiddish"
	};
	// src/js/core/i18n.js
	/**
	* Locale.
	*
	* This object manages translations with pluralization. Also deals with WordPress compatibility.
	* @type {Object}
	*/
	var i18n = {
		lang: "en",
		en: EN
	};
	/**
	* Language setter/getter
	*
	* @param {*} args  Can pass the language code and/or the translation strings as an Object
	* @return {string}
	*/
	i18n.language = (...args) => {
		if (args !== null && args !== void 0 && args.length) {
			if (typeof args[0] !== "string") throw new TypeError("Language code must be a string value");
			if (!/^[a-z]{2,3}((-|_)[a-z]{2})?$/i.test(args[0])) throw new TypeError("Language code must have format 2-3 letters and. optionally, hyphen, underscore followed by 2 more letters");
			i18n.lang = args[0];
			if (i18n[args[0]] === void 0) {
				args[1] = args[1] !== null && args[1] !== void 0 && typeof args[1] === "object" ? args[1] : {};
				i18n[args[0]] = !isObjectEmpty(args[1]) ? args[1] : EN;
			} else if (args[1] !== null && args[1] !== void 0 && typeof args[1] === "object") i18n[args[0]] = args[1];
		}
		return i18n.lang;
	};
	/**
	* Translate a string in the language set up (or English by default)
	*
	* @param {string} message
	* @param {number} pluralParam
	* @return {string}
	*/
	i18n.t = (message, pluralParam = null) => {
		if (typeof message === "string" && message.length) {
			let str, pluralForm;
			const language = i18n.language();
			/**
			* Modify string using algorithm to detect plural forms.
			*
			* @private
			* @see http://stackoverflow.com/questions/1353408/messageformat-in-javascript-parameters-in-localized-ui-strings
			* @param {String|String[]} input   - String or array of strings to pick the plural form
			* @param {Number} number           - Number to determine the proper plural form
			* @param {Number} form             - Number of language family to apply plural form
			* @return {String}
			*/
			const _plural = (input, number, form) => {
				if (typeof input !== "object" || typeof number !== "number" || typeof form !== "number") return input;
				return (() => {
					return [
						(...args) => args[1],
						(...args) => args[0] === 1 ? args[1] : args[2],
						(...args) => args[0] === 0 || args[0] === 1 ? args[1] : args[2],
						(...args) => {
							if (args[0] % 10 === 1 && args[0] % 100 !== 11) return args[1];
							else if (args[0] !== 0) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] === 1 || args[0] === 11) return args[1];
							else if (args[0] === 2 || args[0] === 12) return args[2];
							else if (args[0] > 2 && args[0] < 20) return args[3];
							else return args[4];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 0 || args[0] % 100 > 0 && args[0] % 100 < 20) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] % 10 === 1 && args[0] % 100 !== 11) return args[1];
							else if (args[0] % 10 >= 2 && (args[0] % 100 < 10 || args[0] % 100 >= 20)) return args[2];
							else return [3];
						},
						(...args) => {
							if (args[0] % 10 === 1 && args[0] % 100 !== 11) return args[1];
							else if (args[0] % 10 >= 2 && args[0] % 10 <= 4 && (args[0] % 100 < 10 || args[0] % 100 >= 20)) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] >= 2 && args[0] <= 4) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] % 10 >= 2 && args[0] % 10 <= 4 && (args[0] % 100 < 10 || args[0] % 100 >= 20)) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] % 100 === 1) return args[2];
							else if (args[0] % 100 === 2) return args[3];
							else if (args[0] % 100 === 3 || args[0] % 100 === 4) return args[4];
							else return args[1];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 2) return args[2];
							else if (args[0] > 2 && args[0] < 7) return args[3];
							else if (args[0] > 6 && args[0] < 11) return args[4];
							else return args[5];
						},
						(...args) => {
							if (args[0] === 0) return args[1];
							else if (args[0] === 1) return args[2];
							else if (args[0] === 2) return args[3];
							else if (args[0] % 100 >= 3 && args[0] % 100 <= 10) return args[4];
							else if (args[0] % 100 >= 11) return args[5];
							else return args[6];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 0 || args[0] % 100 > 1 && args[0] % 100 < 11) return args[2];
							else if (args[0] % 100 > 10 && args[0] % 100 < 20) return args[3];
							else return args[4];
						},
						(...args) => {
							if (args[0] % 10 === 1) return args[1];
							else if (args[0] % 10 === 2) return args[2];
							else return args[3];
						},
						(...args) => {
							return args[0] !== 11 && args[0] % 10 === 1 ? args[1] : args[2];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] % 10 >= 2 && args[0] % 10 <= 4 && (args[0] % 100 < 10 || args[0] % 100 >= 20)) return args[2];
							else return args[3];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 2) return args[2];
							else if (args[0] !== 8 && args[0] !== 11) return args[3];
							else return args[4];
						},
						(...args) => {
							return args[0] === 0 ? args[1] : args[2];
						},
						(...args) => {
							if (args[0] === 1) return args[1];
							else if (args[0] === 2) return args[2];
							else if (args[0] === 3) return args[3];
							else return args[4];
						},
						(...args) => {
							if (args[0] === 0) return args[1];
							else if (args[0] === 1) return args[2];
							else return args[3];
						}
					];
				})()[form].apply(null, [number].concat(input));
			};
			if (i18n[language] !== void 0) {
				str = i18n[language][message];
				if (pluralParam !== null && typeof pluralParam === "number") {
					pluralForm = i18n[language]["mejs.plural-form"];
					str = _plural.apply(null, [
						str,
						pluralParam,
						pluralForm
					]);
				}
			}
			if (!str && i18n.en) {
				str = i18n.en[message];
				if (pluralParam !== null && typeof pluralParam === "number") {
					pluralForm = i18n.en["mejs.plural-form"];
					str = _plural.apply(null, [
						str,
						pluralParam,
						pluralForm
					]);
				}
			}
			str = str || message;
			if (pluralParam !== null && typeof pluralParam === "number") str = str.replace("%1", pluralParam);
			return escapeHTML(str);
		}
		return message;
	};
	mejs$1.i18n = i18n;
	if (typeof mejsL10n !== "undefined") mejs$1.i18n.language(mejsL10n.language, mejsL10n.strings);
	// src/js/renderers/html5.js
	/**
	* Native HTML5 Renderer
	*
	* Wraps the native HTML5 <audio> or <video> tag and bubbles its properties, events, and methods up to the mediaElement.
	*/
	var HtmlMediaElement = {
		name: "html5",
		options: { prefix: "html5" },
		/**
		* Determine if a specific element type can be played with this render
		*
		* @param {String} type
		* @return {String}
		*/
		canPlayType: (type) => {
			const mediaElement = import_document.default.createElement("video");
			if (IS_ANDROID && /\/mp(3|4)$/i.test(type) || ~[
				"application/x-mpegurl",
				"vnd.apple.mpegurl",
				"audio/mpegurl",
				"audio/hls",
				"video/hls"
			].indexOf(type.toLowerCase()) && SUPPORTS_NATIVE_HLS) return "yes";
			else if (mediaElement.canPlayType) {
				if (IS_CHROME || IS_FIREFOX || IS_EDGE) return "";
				return mediaElement.canPlayType(type.toLowerCase()).replace(/no/, "");
			} else return "";
		},
		/**
		* Create the player instance and add all native events/methods/properties as possible
		*
		* @param {MediaElement} mediaElement Instance of mejs.MediaElement already created
		* @param {Object} options All the player configuration options passed through constructor
		* @param {Object[]} mediaFiles List of sources with format: {src: url, type: x/y-z}
		* @return {Object}
		*/
		create: (mediaElement, options, mediaFiles) => {
			const id = mediaElement.id + "_" + options.prefix;
			let isActive = false;
			let node = null;
			if (mediaElement.originalNode === void 0 || mediaElement.originalNode === null) {
				node = import_document.default.createElement("audio");
				mediaElement.appendChild(node);
			} else node = mediaElement.originalNode;
			node.setAttribute("id", id);
			const props = mejs$1.html5media.properties, assignGettersSetters = (propName) => {
				const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
				node[`get${capName}`] = () => node[propName];
				node[`set${capName}`] = (value) => {
					if (mejs$1.html5media.readOnlyProperties.indexOf(propName) === -1) node[propName] = value;
				};
			};
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			const events = mejs$1.html5media.events.concat([
				"click",
				"mouseover",
				"mouseout"
			]).filter((e) => e !== "error"), assignEvents = (eventName) => {
				node.addEventListener(eventName, (e) => {
					if (isActive) {
						const event = createEvent(e.type, e.target);
						mediaElement.dispatchEvent(event);
					}
				});
			};
			for (let i = 0, total = events.length; i < total; i++) assignEvents(events[i]);
			node.setSize = (width, height) => {
				node.style.width = `${width}px`;
				node.style.height = `${height}px`;
				return node;
			};
			node.hide = () => {
				isActive = false;
				node.style.display = "none";
				return node;
			};
			node.show = () => {
				isActive = true;
				node.style.display = "";
				return node;
			};
			let index = 0, total = mediaFiles.length;
			if (total > 0) {
				for (; index < total; index++) if (renderer.renderers[options.prefix].canPlayType(mediaFiles[index].type)) {
					node.setAttribute("src", mediaFiles[index].src);
					break;
				}
			}
			node.addEventListener("error", function(e) {
				if (e && e.target && e.target.error && e.target.error.code === 4 && isActive) {
					if (index < total && mediaFiles[index + 1] !== void 0) {
						node.src = mediaFiles[index++].src;
						node.load();
						node.play();
					} else mediaElement.generateError("Media error: Format(s) not supported or source(s) not found", mediaFiles);
				}
			});
			const event = createEvent("rendererready", node, false);
			mediaElement.originalNode.dispatchEvent(event);
			return node;
		}
	};
	import_window.default.HtmlMediaElement = mejs$1.HtmlMediaElement = HtmlMediaElement;
	renderer.add(HtmlMediaElement);
	// src/js/utils/dom.js
	/**
	* Most of the methods have been borrowed/adapted from https://plainjs.com/javascript,
	* except fadeIn/fadeOut (from https://github.com/DimitriMikadze/vanilla-helpers/blob/master/js/vanillaHelpers.js)
	*/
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
	mejs$1.Utils = mejs$1.Utils || {};
	mejs$1.Utils.offset = offset;
	mejs$1.Utils.hasClass = hasClass;
	mejs$1.Utils.addClass = addClass;
	mejs$1.Utils.removeClass = removeClass;
	mejs$1.Utils.toggleClass = toggleClass;
	mejs$1.Utils.fadeIn = fadeIn;
	mejs$1.Utils.fadeOut = fadeOut;
	mejs$1.Utils.siblings = siblings;
	mejs$1.Utils.visible = visible;
	mejs$1.Utils.ajax = ajax;
	mejs$1.Utils.loadScript = loadScript;
	// src/js/renderers/dash.js
	/**
	* Native M(PEG)-Dash renderer
	*
	* Uses dash.js, a reference client implementation for the playback of M(PEG)-DASH via Javascript and compliant browsers.
	* It relies on HTML5 video and MediaSource Extensions for playback.
	* This renderer integrates new events associated with mpd files.
	* @see https://github.com/Dash-Industry-Forum/dash.js
	*
	*/
	var NativeDash = {
		promise: null,
		/**
		* Create a queue to prepare the loading of an DASH source
		*
		* @param {Object} settings - an object with settings needed to load an DASH player instance
		*/
		load: (settings) => {
			if (typeof dashjs !== "undefined") NativeDash.promise = new Promise((resolve) => {
				resolve();
			}).then(() => {
				NativeDash._createPlayer(settings);
			});
			else {
				settings.options.path = typeof settings.options.path === "string" ? settings.options.path : "https://cdn.dashjs.org/latest/dash.all.min.js";
				NativeDash.promise = NativeDash.promise || loadScript(settings.options.path);
				NativeDash.promise.then(() => {
					NativeDash._createPlayer(settings);
				});
			}
			return NativeDash.promise;
		},
		/**
		* Create a new instance of DASH player and trigger a custom event to initialize it
		*
		* @param {Object} settings - an object with settings needed to instantiate DASH object
		*/
		_createPlayer: (settings) => {
			const player = dashjs.MediaPlayer().create();
			import_window.default[`__ready__${settings.id}`](player);
			return player;
		}
	};
	var DashNativeRenderer = {
		name: "native_dash",
		options: {
			prefix: "native_dash",
			dash: {
				path: "https://cdn.dashjs.org/latest/dash.all.min.js",
				debug: false,
				drm: {},
				robustnessLevel: ""
			}
		},
		/**
		* Determine if a specific element type can be played with this render
		*
		* @param {String} type
		* @return {Boolean}
		*/
		canPlayType: (type) => HAS_MSE && ["application/dash+xml"].indexOf(type.toLowerCase()) > -1,
		/**
		* Create the player instance and add all native events/methods/properties as possible
		*
		* @param {MediaElement} mediaElement Instance of mejs.MediaElement already created
		* @param {Object} options All the player configuration options passed through constructor
		* @param {Object[]} mediaFiles List of sources with format: {src: url, type: x/y-z}
		* @return {Object}
		*/
		create: (mediaElement, options, mediaFiles) => {
			const originalNode = mediaElement.originalNode, id = mediaElement.id + "_" + options.prefix, autoplay = originalNode.autoplay, children = originalNode.children;
			let node = null, dashPlayer = null;
			originalNode.removeAttribute("type");
			for (let i = 0, total = children.length; i < total; i++) children[i].removeAttribute("type");
			node = originalNode.cloneNode(true);
			options = Object.assign(options, mediaElement.options);
			const props = mejs$1.html5media.properties, events = mejs$1.html5media.events.concat([
				"click",
				"mouseover",
				"mouseout"
			]).filter((e) => e !== "error"), attachNativeEvents = (e) => {
				const event = createEvent(e.type, mediaElement);
				mediaElement.dispatchEvent(event);
			}, assignGettersSetters = (propName) => {
				const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
				node[`get${capName}`] = () => dashPlayer !== null ? node[propName] : null;
				node[`set${capName}`] = (value) => {
					if (mejs$1.html5media.readOnlyProperties.indexOf(propName) === -1) {
						if (propName === "src") {
							const source = typeof value === "object" && value.src ? value.src : value;
							node[propName] = source;
							if (dashPlayer !== null) {
								dashPlayer.reset();
								for (let i = 0, total = events.length; i < total; i++) node.removeEventListener(events[i], attachNativeEvents);
								dashPlayer = NativeDash._createPlayer({
									options: options.dash,
									id
								});
								if (value && typeof value === "object" && typeof value.drm === "object") {
									dashPlayer.setProtectionData(value.drm);
									if (isString(options.dash.robustnessLevel) && options.dash.robustnessLevel) dashPlayer.getProtectionController().setRobustnessLevel(options.dash.robustnessLevel);
								}
								dashPlayer.attachSource(source);
								if (autoplay) dashPlayer.play();
							}
						} else node[propName] = value;
					}
				};
			};
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			import_window.default["__ready__" + id] = (_dashPlayer) => {
				mediaElement.dashPlayer = dashPlayer = _dashPlayer;
				const dashEvents = dashjs.MediaPlayer.events, assignEvents = (eventName) => {
					if (eventName === "loadedmetadata") {
						dashPlayer.initialize();
						dashPlayer.attachView(node);
						dashPlayer.setAutoPlay(false);
						if (typeof options.dash.drm === "object" && !mejs$1.Utils.isObjectEmpty(options.dash.drm)) {
							dashPlayer.setProtectionData(options.dash.drm);
							if (isString(options.dash.robustnessLevel) && options.dash.robustnessLevel) dashPlayer.getProtectionController().setRobustnessLevel(options.dash.robustnessLevel);
						}
						dashPlayer.attachSource(node.getSrc());
					}
					node.addEventListener(eventName, attachNativeEvents);
				};
				for (let i = 0, total = events.length; i < total; i++) assignEvents(events[i]);
				/**
				* Custom M(PEG)-DASH events
				*
				* These events can be attached to the original node using addEventListener and the name of the event,
				* not using dashjs.MediaPlayer.events object
				* @see http://cdn.dashjs.org/latest/jsdoc/MediaPlayerEvents.html
				*/
				const assignMdashEvents = (e) => {
					if (e.type.toLowerCase() === "error") {
						mediaElement.generateError(e.message, node.src);
						console.error(e);
					} else {
						const event = createEvent(e.type, mediaElement);
						event.data = e;
						mediaElement.dispatchEvent(event);
					}
				};
				for (const eventType in dashEvents) if (Object.prototype.hasOwnProperty.call(dashEvents, eventType)) dashPlayer.on(dashEvents[eventType], (e) => assignMdashEvents(e));
			};
			if (mediaFiles && mediaFiles.length > 0) {
				for (let i = 0, total = mediaFiles.length; i < total; i++) if (renderer.renderers[options.prefix].canPlayType(mediaFiles[i].type)) {
					node.setAttribute("src", mediaFiles[i].src);
					if (typeof mediaFiles[i].drm !== "undefined") options.dash.drm = mediaFiles[i].drm;
					break;
				}
			}
			node.setAttribute("id", id);
			originalNode.parentNode.insertBefore(node, originalNode);
			originalNode.autoplay = false;
			originalNode.style.display = "none";
			node.setSize = (width, height) => {
				node.style.width = `${width}px`;
				node.style.height = `${height}px`;
				return node;
			};
			node.hide = () => {
				node.pause();
				node.style.display = "none";
				return node;
			};
			node.show = () => {
				node.style.display = "";
				return node;
			};
			node.destroy = () => {
				if (dashPlayer !== null) dashPlayer.reset();
			};
			const event = createEvent("rendererready", node, false);
			mediaElement.originalNode.dispatchEvent(event);
			mediaElement.promises.push(NativeDash.load({
				options: options.dash,
				id
			}));
			return node;
		}
	};
	/**
	* Register Native M(PEG)-Dash type based on URL structure
	*
	*/
	typeChecks.push((url) => ~url.toLowerCase().indexOf(".mpd") ? "application/dash+xml" : null);
	renderer.add(DashNativeRenderer);
	// src/js/renderers/hls.js
	/**
	* Native HLS renderer
	*
	* Uses DailyMotion's hls.js, which is a JavaScript library which implements an HTTP Live Streaming client.
	* It relies on HTML5 video and MediaSource Extensions for playback.
	* @see https://github.com/video-dev/hls.js
	*
	*/
	var NativeHls = {
		promise: null,
		/**
		* Create a queue to prepare the loading of an HLS source
		*
		* @param {Object} settings - an object with settings needed to load an HLS player instance
		*/
		load: (settings) => {
			if (typeof Hls !== "undefined") NativeHls.promise = new Promise((resolve) => {
				resolve();
			}).then(() => {
				NativeHls._createPlayer(settings);
			});
			else {
				settings.options.path = typeof settings.options.path === "string" ? settings.options.path : "https://cdn.jsdelivr.net/npm/hls.js@latest";
				NativeHls.promise = NativeHls.promise || loadScript(settings.options.path);
				NativeHls.promise.then(() => {
					NativeHls._createPlayer(settings);
				});
			}
			return NativeHls.promise;
		},
		/**
		* Create a new instance of HLS player and trigger a custom event to initialize it
		*
		* @param {Object} settings - an object with settings needed to instantiate HLS object
		* @return {Hls}
		*/
		_createPlayer: (settings) => {
			const player = new Hls(settings.options);
			import_window.default[`__ready__${settings.id}`](player);
			return player;
		}
	};
	var HlsNativeRenderer = {
		name: "native_hls",
		options: {
			prefix: "native_hls",
			hls: {
				path: "https://cdn.jsdelivr.net/npm/hls.js@latest",
				autoStartLoad: false,
				debug: false
			}
		},
		/**
		* Determine if a specific element type can be played with this render
		*
		* @param {String} type
		* @return {Boolean}
		*/
		canPlayType: (type) => HAS_MSE && [
			"application/x-mpegurl",
			"application/vnd.apple.mpegurl",
			"audio/mpegurl",
			"audio/hls",
			"video/hls"
		].indexOf(type.toLowerCase()) > -1,
		/**
		* Create the player instance and add all native events/methods/properties as possible
		*
		* @param {MediaElement} mediaElement Instance of mejs.MediaElement already created
		* @param {Object} options All the player configuration options passed through constructor
		* @param {Object[]} mediaFiles List of sources with format: {src: url, type: x/y-z}
		* @return {Object}
		*/
		create: (mediaElement, options, mediaFiles) => {
			const originalNode = mediaElement.originalNode, id = mediaElement.id + "_" + options.prefix, preload = originalNode.getAttribute("preload"), autoplay = originalNode.autoplay;
			let hlsPlayer = null, node = null, index = 0, total = mediaFiles.length;
			node = originalNode.cloneNode(true);
			options = Object.assign(options, mediaElement.options);
			options.hls.autoStartLoad = preload && preload !== "none" || autoplay;
			const props = mejs$1.html5media.properties, events = mejs$1.html5media.events.concat([
				"click",
				"mouseover",
				"mouseout"
			]).filter((e) => e !== "error"), attachNativeEvents = (e) => {
				const event = createEvent(e.type, mediaElement);
				mediaElement.dispatchEvent(event);
			}, assignGettersSetters = (propName) => {
				const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
				node[`get${capName}`] = () => hlsPlayer !== null ? node[propName] : null;
				node[`set${capName}`] = (value) => {
					if (mejs$1.html5media.readOnlyProperties.indexOf(propName) === -1) {
						if (propName === "src") {
							node[propName] = typeof value === "object" && value.src ? value.src : value;
							if (hlsPlayer !== null) {
								hlsPlayer.destroy();
								for (let i = 0, total = events.length; i < total; i++) node.removeEventListener(events[i], attachNativeEvents);
								hlsPlayer = NativeHls._createPlayer({
									options: options.hls,
									id
								});
								hlsPlayer.loadSource(value);
								hlsPlayer.attachMedia(node);
							}
						} else node[propName] = value;
					}
				};
			};
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			import_window.default["__ready__" + id] = (_hlsPlayer) => {
				mediaElement.hlsPlayer = hlsPlayer = _hlsPlayer;
				const hlsEvents = Hls.Events, assignEvents = (eventName) => {
					if (eventName === "loadedmetadata") {
						const url = mediaElement.originalNode.src;
						hlsPlayer.detachMedia();
						hlsPlayer.loadSource(url);
						hlsPlayer.attachMedia(node);
					}
					node.addEventListener(eventName, attachNativeEvents);
				};
				for (let i = 0, total = events.length; i < total; i++) assignEvents(events[i]);
				/**
				* Custom HLS events
				*
				* These events can be attached to the original node using addEventListener and the name of the event,
				* not using Hls.Events object
				* @see https://github.com/video-dev/hls.js/blob/master/src/events.js
				* @see https://github.com/video-dev/hls.js/blob/master/src/errors.js
				* @see https://github.com/video-dev/hls.js/blob/master/doc/API.md#runtime-events
				* @see https://github.com/video-dev/hls.js/blob/master/doc/API.md#errors
				*/
				let recoverDecodingErrorDate, recoverSwapAudioCodecDate;
				const assignHlsEvents = function(name, data) {
					if (name === "hlsError") {
						console.warn(data);
						data = data[1];
						if (data.fatal) {
							switch (data.type) {
								case "mediaError":
									const now = (/* @__PURE__ */ new Date()).getTime();
									if (!recoverDecodingErrorDate || now - recoverDecodingErrorDate > 3e3) {
										recoverDecodingErrorDate = (/* @__PURE__ */ new Date()).getTime();
										hlsPlayer.recoverMediaError();
									} else if (!recoverSwapAudioCodecDate || now - recoverSwapAudioCodecDate > 3e3) {
										recoverSwapAudioCodecDate = (/* @__PURE__ */ new Date()).getTime();
										console.warn("Attempting to swap Audio Codec and recover from media error");
										hlsPlayer.swapAudioCodec();
										hlsPlayer.recoverMediaError();
									} else {
										const message = "Cannot recover, last media error recovery failed";
										mediaElement.generateError(message, node.src);
										console.error(message);
									}
									break;
								case "networkError":
									if (data.details === "manifestLoadError") {
										if (index < total && mediaFiles[index + 1] !== void 0) {
											node.setSrc(mediaFiles[index++].src);
											node.load();
											node.play();
										} else {
											const message = "Network error";
											mediaElement.generateError(message, mediaFiles);
											console.error(message);
										}
									} else {
										const message = "Network error";
										mediaElement.generateError(message, mediaFiles);
										console.error(message);
									}
									break;
								default: hlsPlayer.destroy();
							}
							return;
						}
					}
					const event = createEvent(name, mediaElement);
					event.data = data;
					mediaElement.dispatchEvent(event);
				};
				for (const eventType in hlsEvents) if (Object.prototype.hasOwnProperty.call(hlsEvents, eventType)) hlsPlayer.on(hlsEvents[eventType], (...args) => assignHlsEvents(hlsEvents[eventType], args));
			};
			if (total > 0) {
				for (; index < total; index++) if (renderer.renderers[options.prefix].canPlayType(mediaFiles[index].type)) {
					node.setAttribute("src", mediaFiles[index].src);
					break;
				}
			}
			if (preload !== "auto" && !autoplay) {
				node.addEventListener("play", () => {
					if (hlsPlayer !== null) hlsPlayer.startLoad();
				});
				node.addEventListener("pause", () => {
					if (hlsPlayer !== null) hlsPlayer.stopLoad();
				});
			}
			node.setAttribute("id", id);
			originalNode.parentNode.insertBefore(node, originalNode);
			originalNode.autoplay = false;
			originalNode.style.display = "none";
			node.setSize = (width, height) => {
				node.style.width = `${width}px`;
				node.style.height = `${height}px`;
				return node;
			};
			node.hide = () => {
				node.pause();
				node.style.display = "none";
				return node;
			};
			node.show = () => {
				node.style.display = "";
				return node;
			};
			node.destroy = () => {
				if (hlsPlayer !== null) {
					hlsPlayer.stopLoad();
					hlsPlayer.destroy();
				}
			};
			const event = createEvent("rendererready", node, false);
			mediaElement.originalNode.dispatchEvent(event);
			mediaElement.promises.push(NativeHls.load({
				options: options.hls,
				id
			}));
			return node;
		}
	};
	/**
	* Register Native HLS type based on URL structure
	*
	*/
	typeChecks.push((url) => ~url.toLowerCase().indexOf(".m3u8") ? "application/x-mpegURL" : null);
	renderer.add(HlsNativeRenderer);
	// src/js/renderers/youtube.js
	/**
	* YouTube renderer
	*
	* Uses <iframe> approach and uses YouTube API to manipulate it.
	* Note: IE6-7 don't have postMessage so don't support <iframe> API, and IE8 doesn't fire the onReady event,
	* so it doesn't work - not sure if Google problem or not.
	* @see https://developers.google.com/youtube/iframe_api_reference
	*/
	var YouTubeApi = {
		/**
		* @type {Boolean}
		*/
		isIframeStarted: false,
		/**
		* @type {Boolean}
		*/
		isIframeLoaded: false,
		/**
		* @type {Array}
		*/
		iframeQueue: [],
		/**
		* Create a queue to prepare the creation of <iframe>
		*
		* @param {Object} settings - an object with settings needed to create <iframe>
		*/
		enqueueIframe: (settings) => {
			YouTubeApi.isLoaded = typeof YT !== "undefined" && YT.loaded;
			if (YouTubeApi.isLoaded) YouTubeApi.createIframe(settings);
			else {
				YouTubeApi.loadIframeApi();
				YouTubeApi.iframeQueue.push(settings);
			}
		},
		/**
		* Load YouTube API script on the header of the document
		*
		*/
		loadIframeApi: () => {
			if (!YouTubeApi.isIframeStarted) {
				loadScript("https://www.youtube.com/player_api");
				YouTubeApi.isIframeStarted = true;
			}
		},
		/**
		* Process queue of YouTube <iframe> element creation
		*
		*/
		iFrameReady: () => {
			YouTubeApi.isLoaded = true;
			YouTubeApi.isIframeLoaded = true;
			while (YouTubeApi.iframeQueue.length > 0) {
				const settings = YouTubeApi.iframeQueue.pop();
				YouTubeApi.createIframe(settings);
			}
		},
		/**
		* Create a new instance of YouTube API player and trigger a custom event to initialize it
		*
		* @param {Object} settings - an object with settings needed to create <iframe>
		*/
		createIframe: (settings) => {
			return new YT.Player(settings.containerId, settings);
		},
		/**
		* Extract ID from YouTube's URL to be loaded through API
		* Valid URL format(s):
		* - http://www.youtube.com/watch?feature=player_embedded&v=yyWWXSwtPP0
		* - http://www.youtube.com/v/VIDEO_ID?version=3
		* - http://youtu.be/Djd6tPrxc08
		* - http://www.youtube-nocookie.com/watch?feature=player_embedded&v=yyWWXSwtPP0
		* - https://youtube.com/watch?v=1XwU8H6e8Ts
		*
		* @param {String} url
		* @return {string}
		*/
		getYouTubeId: (url) => {
			let youTubeId = "";
			if (url.indexOf("?") > 0) {
				youTubeId = YouTubeApi.getYouTubeIdFromParam(url);
				if (youTubeId === "") youTubeId = YouTubeApi.getYouTubeIdFromUrl(url);
			} else youTubeId = YouTubeApi.getYouTubeIdFromUrl(url);
			youTubeId = youTubeId.substring(youTubeId.lastIndexOf("/") + 1).split("?");
			return youTubeId[0];
		},
		/**
		* Get ID from URL with format: http://www.youtube.com/watch?feature=player_embedded&v=yyWWXSwtPP0
		*
		* @param {String} url
		* @returns {string}
		*/
		getYouTubeIdFromParam: (url) => {
			if (url === void 0 || url === null || !url.trim().length) return null;
			const parameters = url.split("?")[1].split("&");
			let youTubeId = "";
			for (let i = 0, total = parameters.length; i < total; i++) {
				const paramParts = parameters[i].split("=");
				if (paramParts[0] === "v") {
					youTubeId = paramParts[1];
					break;
				}
			}
			return youTubeId;
		},
		/**
		* Get ID from URL with formats
		*  - http://www.youtube.com/v/VIDEO_ID?version=3
		*  - http://youtu.be/Djd6tPrxc08
		* @param {String} url
		* @return {?String}
		*/
		getYouTubeIdFromUrl: (url) => {
			if (url === void 0 || url === null || !url.trim().length) return null;
			url = url.split("?")[0];
			return url.substring(url.lastIndexOf("/") + 1);
		},
		/**
		* Inject `no-cookie` element to URL. Only works with format: http://www.youtube.com/v/VIDEO_ID?version=3
		* @param {String} url
		* @return {?String}
		*/
		getYouTubeNoCookieUrl: (url) => {
			if (url === void 0 || url === null || !url.trim().length || url.indexOf("//www.youtube") === -1) return url;
			const parts = url.split("/");
			parts[2] = parts[2].replace(".com", "-nocookie.com");
			return parts.join("/");
		}
	};
	var YouTubeIframeRenderer = {
		name: "youtube_iframe",
		options: {
			prefix: "youtube_iframe",
			/**
			* Custom configuration for YouTube player
			*
			* @see https://developers.google.com/youtube/player_parameters#Parameters
			* @type {Object}
			*/
			youtube: {
				autoplay: 0,
				controls: 0,
				disablekb: 1,
				end: 0,
				loop: 0,
				modestbranding: 0,
				playsinline: 0,
				rel: 0,
				showinfo: 0,
				start: 0,
				iv_load_policy: 3,
				nocookie: false,
				imageQuality: null
			}
		},
		/**
		* Determine if a specific element type can be played with this render
		*
		* @param {String} type
		* @return {Boolean}
		*/
		canPlayType: (type) => ~["video/youtube", "video/x-youtube"].indexOf(type.toLowerCase()),
		/**
		* Create the player instance and add all native events/methods/properties as possible
		*
		* @param {MediaElement} mediaElement Instance of mejs.MediaElement already created
		* @param {Object} options All the player configuration options passed through constructor
		* @param {Object[]} mediaFiles List of sources with format: {src: url, type: x/y-z}
		* @return {Object}
		*/
		create: (mediaElement, options, mediaFiles) => {
			const youtube = {}, apiStack = [], readyState = 4;
			let youTubeApi = null, paused = true, ended = false, youTubeIframe = null, volume = 1;
			youtube.options = options;
			youtube.id = mediaElement.id + "_" + options.prefix;
			youtube.mediaElement = mediaElement;
			const props = mejs$1.html5media.properties, assignGettersSetters = (propName) => {
				const capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
				youtube[`get${capName}`] = () => {
					if (youTubeApi !== null) {
						const value = null;
						switch (propName) {
							case "currentTime": return youTubeApi.getCurrentTime();
							case "duration": return youTubeApi.getDuration();
							case "volume":
								volume = youTubeApi.getVolume() / 100;
								return volume;
							case "playbackRate": return youTubeApi.getPlaybackRate();
							case "paused": return paused;
							case "ended": return ended;
							case "muted": return youTubeApi.isMuted();
							case "buffered":
								const percentLoaded = youTubeApi.getVideoLoadedFraction(), duration = youTubeApi.getDuration();
								return {
									start: () => {
										return 0;
									},
									end: () => {
										return percentLoaded * duration;
									},
									length: 1
								};
							case "src": return youTubeApi.getVideoUrl();
							case "readyState": return readyState;
						}
						return value;
					} else return null;
				};
				youtube[`set${capName}`] = (value) => {
					if (youTubeApi !== null) switch (propName) {
						case "src":
							const url = typeof value === "string" ? value : value[0].src, videoId = YouTubeApi.getYouTubeId(url);
							if (mediaElement.originalNode.autoplay) youTubeApi.loadVideoById(videoId);
							else youTubeApi.cueVideoById(videoId);
							break;
						case "currentTime":
							youTubeApi.seekTo(value);
							break;
						case "muted":
							if (value) youTubeApi.mute();
							else youTubeApi.unMute();
							setTimeout(() => {
								const event = createEvent("volumechange", youtube);
								mediaElement.dispatchEvent(event);
							}, 50);
							break;
						case "volume":
							volume = value;
							youTubeApi.setVolume(value * 100);
							setTimeout(() => {
								const event = createEvent("volumechange", youtube);
								mediaElement.dispatchEvent(event);
							}, 50);
							break;
						case "playbackRate":
							youTubeApi.setPlaybackRate(value);
							setTimeout(() => {
								const event = createEvent("ratechange", youtube);
								mediaElement.dispatchEvent(event);
							}, 50);
							break;
						case "readyState":
							const event = createEvent("canplay", youtube);
							mediaElement.dispatchEvent(event);
					}
					else apiStack.push({
						type: "set",
						propName,
						value
					});
				};
			};
			for (let i = 0, total = props.length; i < total; i++) assignGettersSetters(props[i]);
			const methods = mejs$1.html5media.methods, assignMethods = (methodName) => {
				youtube[methodName] = () => {
					if (youTubeApi !== null) switch (methodName) {
						case "play":
							paused = false;
							return youTubeApi.playVideo();
						case "pause":
							paused = true;
							return youTubeApi.pauseVideo();
						case "load": return null;
					}
					else apiStack.push({
						type: "call",
						methodName
					});
				};
			};
			for (let i = 0, total = methods.length; i < total; i++) assignMethods(methods[i]);
			/**
			* Generate custom errors for YouTube based on the API specifications
			*
			* @see https://developers.google.com/youtube/iframe_api_reference#onError
			* @param {Object} error
			*/
			const errorHandler = (error) => {
				let message = "";
				switch (error.data) {
					case 2:
						message = "The request contains an invalid parameter value. Verify that video ID has 11 characters and that contains no invalid characters, such as exclamation points or asterisks.";
						break;
					case 5:
						message = "The requested content cannot be played in an HTML5 player or another error related to the HTML5 player has occurred.";
						break;
					case 100:
						message = "The video requested was not found. Either video has been removed or has been marked as private.";
						break;
					case 101:
					case 105:
						message = "The owner of the requested video does not allow it to be played in embedded players.";
						break;
					default: message = "Unknown error.";
				}
				mediaElement.generateError(`Code ${error.data}: ${message}`, mediaFiles);
			};
			const youtubeContainer = import_document.default.createElement("div");
			youtubeContainer.id = youtube.id;
			if (youtube.options.youtube.nocookie) mediaElement.originalNode.src = YouTubeApi.getYouTubeNoCookieUrl(mediaFiles[0].src);
			mediaElement.originalNode.parentNode.insertBefore(youtubeContainer, mediaElement.originalNode);
			mediaElement.originalNode.style.display = "none";
			const isAudio = mediaElement.originalNode.tagName.toLowerCase() === "audio", height = isAudio ? "1" : mediaElement.originalNode.height, width = isAudio ? "1" : mediaElement.originalNode.width, videoId = YouTubeApi.getYouTubeId(mediaFiles[0].src), youtubeSettings = {
				id: youtube.id,
				containerId: youtubeContainer.id,
				videoId,
				height,
				width,
				host: youtube.options.youtube && youtube.options.youtube.nocookie ? "https://www.youtube-nocookie.com" : void 0,
				playerVars: Object.assign({
					controls: 0,
					rel: 0,
					disablekb: 1,
					showinfo: 0,
					modestbranding: 0,
					html5: 1,
					iv_load_policy: 3
				}, youtube.options.youtube),
				origin: import_window.default.location.host,
				events: {
					onReady: (e) => {
						mediaElement.youTubeApi = youTubeApi = e.target;
						mediaElement.youTubeState = {
							paused: true,
							ended: false
						};
						if (apiStack.length) for (let i = 0, total = apiStack.length; i < total; i++) {
							const stackItem = apiStack[i];
							if (stackItem.type === "set") {
								const propName = stackItem.propName, capName = `${propName.substring(0, 1).toUpperCase()}${propName.substring(1)}`;
								youtube[`set${capName}`](stackItem.value);
							} else if (stackItem.type === "call") youtube[stackItem.methodName]();
						}
						youTubeIframe = youTubeApi.getIframe();
						if (mediaElement.originalNode.muted) youTubeApi.mute();
						const events = ["mouseover", "mouseout"], assignEvents = (e) => {
							const newEvent = createEvent(e.type, youtube);
							mediaElement.dispatchEvent(newEvent);
						};
						for (let i = 0, total = events.length; i < total; i++) youTubeIframe.addEventListener(events[i], assignEvents, false);
						const initEvents = [
							"rendererready",
							"loadedmetadata",
							"loadeddata",
							"canplay"
						];
						for (let i = 0, total = initEvents.length; i < total; i++) {
							const event = createEvent(initEvents[i], youtube, true);
							mediaElement.dispatchEvent(event);
						}
					},
					onStateChange: (e) => {
						let events = [];
						switch (e.data) {
							case -1:
								events = ["loadedmetadata"];
								paused = true;
								ended = false;
								break;
							case 0:
								events = ["ended"];
								paused = false;
								ended = !youtube.options.youtube.loop;
								if (!youtube.options.youtube.loop) youtube.stopInterval();
								break;
							case 1:
								events = ["play", "playing"];
								paused = false;
								ended = false;
								youtube.startInterval();
								break;
							case 2:
								events = ["pause"];
								paused = true;
								ended = false;
								youtube.stopInterval();
								break;
							case 3:
								events = ["progress"];
								ended = false;
								break;
							case 5:
								events = [
									"loadeddata",
									"loadedmetadata",
									"canplay"
								];
								paused = true;
								ended = false;
						}
						for (let i = 0, total = events.length; i < total; i++) {
							const event = createEvent(events[i], youtube);
							mediaElement.dispatchEvent(event);
						}
					},
					onError: (e) => errorHandler(e)
				}
			};
			if (isAudio || mediaElement.originalNode.hasAttribute("playsinline")) youtubeSettings.playerVars.playsinline = 1;
			if (mediaElement.originalNode.controls) youtubeSettings.playerVars.controls = 1;
			if (mediaElement.originalNode.autoplay) youtubeSettings.playerVars.autoplay = 1;
			if (mediaElement.originalNode.loop) youtubeSettings.playerVars.loop = 1;
			if ((youtubeSettings.playerVars.loop && parseInt(youtubeSettings.playerVars.loop, 10) === 1 || mediaElement.originalNode.src.indexOf("loop=") > -1) && !youtubeSettings.playerVars.playlist && mediaElement.originalNode.src.indexOf("playlist=") === -1) youtubeSettings.playerVars.playlist = YouTubeApi.getYouTubeId(mediaElement.originalNode.src);
			YouTubeApi.enqueueIframe(youtubeSettings);
			youtube.onEvent = (eventName, player, _youTubeState) => {
				if (_youTubeState !== null && _youTubeState !== void 0) mediaElement.youTubeState = _youTubeState;
			};
			youtube.setSize = (width, height) => {
				if (youTubeApi !== null) youTubeApi.setSize(width, height);
			};
			youtube.hide = () => {
				youtube.stopInterval();
				youtube.pause();
				if (youTubeIframe) youTubeIframe.style.display = "none";
			};
			youtube.show = () => {
				if (youTubeIframe) youTubeIframe.style.display = "";
			};
			youtube.destroy = () => {
				youTubeApi.destroy();
			};
			youtube.interval = null;
			youtube.startInterval = () => {
				youtube.interval = setInterval(() => {
					const event = createEvent("timeupdate", youtube);
					mediaElement.dispatchEvent(event);
				}, 250);
			};
			youtube.stopInterval = () => {
				if (youtube.interval) clearInterval(youtube.interval);
			};
			youtube.getPosterUrl = () => {
				const quality = options.youtube.imageQuality, resolutions = [
					"default",
					"hqdefault",
					"mqdefault",
					"sddefault",
					"maxresdefault"
				], id = YouTubeApi.getYouTubeId(mediaElement.originalNode.src);
				return quality && resolutions.indexOf(quality) > -1 && id ? `https://img.youtube.com/vi/${id}/${quality}.jpg` : "";
			};
			return youtube;
		}
	};
	import_window.default.onYouTubePlayerAPIReady = () => {
		YouTubeApi.iFrameReady();
	};
	typeChecks.push((url) => /\/\/(www\.youtube|youtu\.?be)/i.test(url) ? "video/x-youtube" : null);
	renderer.add(YouTubeIframeRenderer);
	// src/js/player/default.js
	var DefaultPlayer = class {
		/**
		*
		* @param {MediaElementPlayer} player
		*/
		constructor(player) {
			this.media = player.media;
			this.isVideo = player.isVideo;
			this.classPrefix = player.options.classPrefix;
			this.createIframeLayer = () => player.createIframeLayer();
			this.setPoster = (url) => player.setPoster(url);
			return this;
		}
		get paused() {
			return this.media.paused;
		}
		set muted(muted) {
			this.setMuted(muted);
		}
		get muted() {
			return this.media.muted;
		}
		get ended() {
			return this.media.ended;
		}
		get readyState() {
			return this.media.readyState;
		}
		set currentTime(time) {
			this.setCurrentTime(time);
		}
		get currentTime() {
			return this.getCurrentTime();
		}
		get duration() {
			return this.getDuration();
		}
		get remainingTime() {
			return this.getDuration() - this.currentTime();
		}
		set volume(volume) {
			this.setVolume(volume);
		}
		get volume() {
			return this.getVolume();
		}
		set src(src) {
			this.setSrc(src);
		}
		get src() {
			return this.getSrc();
		}
		play() {
			return this.media.play();
		}
		pause() {
			return this.media.pause();
		}
		load() {
			const t = this;
			if (!t.isLoaded) t.media.load();
			t.isLoaded = true;
		}
		setCurrentTime(time) {
			this.media.setCurrentTime(time);
		}
		getCurrentTime() {
			return this.media.currentTime;
		}
		getDuration() {
			let duration = this.media.getDuration();
			if (duration === 1e400 && this.media.seekable && this.media.seekable.length) duration = this.media.seekable.end(0);
			return duration;
		}
		setVolume(volume) {
			this.media.setVolume(volume);
		}
		getVolume() {
			return this.media.getVolume();
		}
		setMuted(value) {
			this.media.setMuted(value);
		}
		setSrc(src) {
			const t = this, layer = document.getElementById(`${t.media.id}-iframe-overlay`);
			if (layer) layer.remove();
			t.media.setSrc(src);
			t.createIframeLayer();
			if (t.media.renderer !== null && typeof t.media.renderer.getPosterUrl === "function") t.setPoster(t.media.renderer.getPosterUrl());
		}
		getSrc() {
			return this.media.getSrc();
		}
		canPlayType(type) {
			return this.media.canPlayType(type);
		}
	};
	import_window.default.DefaultPlayer = DefaultPlayer;
	// src/js/utils/time.js
	/**
	* Indicate if FPS is dropFrame (typically non-integer frame rates: 29.976)
	*
	* @param {Number} fps - Frames per second
	* @return {Boolean}
	*/
	function isDropFrame(fps = 25) {
		return !(fps % 1 === 0);
	}
	/**
	* Format a numeric time in format '00:00:00'
	*
	* @param {Number} time - Ideally a number, but if not or less than zero, is defaulted to zero
	* @param {Boolean} forceHours
	* @param {Boolean} showFrameCount
	* @param {Number} fps - Frames per second
	* @param {Number} secondsDecimalLength - Number of decimals to display if any
	* @param {String} timeFormat
	* @return {String}
	*/
	function secondsToTimeCode(time, forceHours = false, showFrameCount = false, fps = 25, secondsDecimalLength = 0, timeFormat = "hh:mm:ss") {
		time = !time || typeof time !== "number" || time < 0 ? 0 : time;
		let dropFrames = Math.round(fps * .066666), timeBase = Math.round(fps), framesPer24Hours = Math.round(fps * 3600) * 24, framesPer10Minutes = Math.round(fps * 600), frameSep = isDropFrame(fps) ? ";" : ":", hours, minutes, seconds, frames, f = Math.round(time * fps);
		if (isDropFrame(fps)) {
			if (f < 0) f = framesPer24Hours + f;
			f = f % framesPer24Hours;
			const d = Math.floor(f / framesPer10Minutes);
			const m = f % framesPer10Minutes;
			f = f + dropFrames * 9 * d;
			if (m > dropFrames) f = f + dropFrames * Math.floor((m - dropFrames) / Math.round(timeBase * 60 - dropFrames));
			const timeBaseDivision = Math.floor(f / timeBase);
			hours = Math.floor(Math.floor(timeBaseDivision / 60) / 60);
			minutes = Math.floor(timeBaseDivision / 60) % 60;
			if (showFrameCount) seconds = timeBaseDivision % 60;
			else seconds = Math.floor(f / timeBase % 60).toFixed(secondsDecimalLength);
		} else {
			hours = Math.floor(time / 3600) % 24;
			minutes = Math.floor(time / 60) % 60;
			if (showFrameCount) seconds = Math.floor(time % 60);
			else seconds = Math.floor(time % 60).toFixed(secondsDecimalLength);
		}
		hours = hours <= 0 ? 0 : hours;
		minutes = minutes <= 0 ? 0 : minutes;
		seconds = seconds <= 0 ? 0 : seconds;
		seconds = seconds === 60 ? 0 : seconds;
		minutes = minutes === 60 ? 0 : minutes;
		const timeFormatFrags = timeFormat.split(":");
		const timeFormatSettings = {};
		for (let i = 0, total = timeFormatFrags.length; i < total; ++i) {
			let unique = "";
			for (let j = 0, t = timeFormatFrags[i].length; j < t; j++) if (unique.indexOf(timeFormatFrags[i][j]) < 0) unique += timeFormatFrags[i][j];
			if (~[
				"f",
				"s",
				"m",
				"h"
			].indexOf(unique)) timeFormatSettings[unique] = timeFormatFrags[i].length;
		}
		let result = forceHours || hours > 0 ? `${hours < 10 && timeFormatSettings.h > 1 ? `0${hours}` : hours}:` : "";
		result += `${minutes < 10 && timeFormatSettings.m > 1 ? `0${minutes}` : minutes}:`;
		result += `${seconds < 10 && timeFormatSettings.s > 1 ? `0${seconds}` : seconds}`;
		if (showFrameCount) {
			frames = (f % timeBase).toFixed(0);
			frames = frames <= 0 ? 0 : frames;
			result += frames < 10 && timeFormatSettings.f ? `${frameSep}0${frames}` : `${frameSep}${frames}`;
		}
		return result;
	}
	/**
	* Convert a '00:00:00' time string into seconds
	*
	* @param {String} time
	* @param {Number} fps - Frames per second
	* @return {Number}
	*/
	function timeCodeToSeconds(time, fps = 25) {
		if (typeof time !== "string") throw new TypeError("Time must be a string");
		if (time.indexOf(";") > 0) time = time.replace(";", ":");
		if (!/\d{2}(:\d{2}){0,3}/i.test(time)) throw new TypeError("Time code must have the format `00:00:00`");
		const parts = time.split(":");
		let output, hours = 0, minutes = 0, seconds = 0, frames = 0, totalMinutes = 0, dropFrames = Math.round(fps * .066666), timeBase = Math.round(fps), hFrames = timeBase * 3600, mFrames = timeBase * 60;
		switch (parts.length) {
			default:
			case 1:
				seconds = parseInt(parts[0], 10);
				break;
			case 2:
				minutes = parseInt(parts[0], 10);
				seconds = parseInt(parts[1], 10);
				break;
			case 3:
				hours = parseInt(parts[0], 10);
				minutes = parseInt(parts[1], 10);
				seconds = parseInt(parts[2], 10);
				break;
			case 4:
				hours = parseInt(parts[0], 10);
				minutes = parseInt(parts[1], 10);
				seconds = parseInt(parts[2], 10);
				frames = parseInt(parts[3], 10);
		}
		if (isDropFrame(fps)) {
			totalMinutes = 60 * hours + minutes;
			output = hFrames * hours + mFrames * minutes + timeBase * seconds + frames - dropFrames * (totalMinutes - Math.floor(totalMinutes / 10));
		} else output = (hFrames * hours + mFrames * minutes + fps * seconds + frames) / fps;
		return parseFloat(output.toFixed(3));
	}
	/**
	* Calculate the time format to use
	*
	* There is a default format set in the options but it can be incomplete, so it is adjusted according to the media
	* duration. Format: 'hh:mm:ss:ff'
	* @param {*} time - Ideally a number, but if not or less than zero, is defaulted to zero
	* @param {Object} options
	* @param {Number} fps - Frames per second
	*/
	function calculateTimeFormat(time, options, fps = 25) {
		time = !time || typeof time !== "number" || time < 0 ? 0 : time;
		const hours = Math.floor(time / 3600) % 24, minutes = Math.floor(time / 60) % 60, seconds = Math.floor(time % 60), lis = [
			[Math.floor((time % 1 * fps).toFixed(3)), "f"],
			[seconds, "s"],
			[minutes, "m"],
			[hours, "h"]
		];
		let format = options.timeFormat, firstTwoPlaces = format[1] === format[0], separatorIndex = firstTwoPlaces ? 2 : 1, separator = format.length < separatorIndex ? format[separatorIndex] : ":", firstChar = format[0], required = false;
		for (let i = 0, len = lis.length; i < len; i++) if (~format.indexOf(lis[i][1])) required = true;
		else if (required) {
			let hasNextValue = false;
			for (let j = i; j < len; j++) if (lis[j][0] > 0) {
				hasNextValue = true;
				break;
			}
			if (!hasNextValue) break;
			if (!firstTwoPlaces) format = firstChar + format;
			format = lis[i][1] + separator + format;
			if (firstTwoPlaces) format = lis[i][1] + format;
			firstChar = lis[i][1];
		}
		options.timeFormat = format;
	}
	/**
	* Convert Society of Motion Picture and Television Engineers (SMTPE) time code into seconds
	*
	* @param {String} SMPTE
	* @return {Number}
	*/
	function convertSMPTEtoSeconds(SMPTE) {
		if (typeof SMPTE !== "string") throw new TypeError("Argument must be a string value");
		SMPTE = SMPTE.replace(",", ".");
		const decimalLen = ~SMPTE.indexOf(".") ? SMPTE.split(".")[1].length : 0;
		let secs = 0, multiplier = 1;
		SMPTE = SMPTE.split(":").reverse();
		for (let i = 0, total = SMPTE.length; i < total; i++) {
			multiplier = 1;
			if (i > 0) multiplier = Math.pow(60, i);
			secs += Number(SMPTE[i]) * multiplier;
		}
		return Number(secs.toFixed(decimalLen));
	}
	mejs$1.Utils = mejs$1.Utils || {};
	mejs$1.Utils.secondsToTimeCode = secondsToTimeCode;
	mejs$1.Utils.timeCodeToSeconds = timeCodeToSeconds;
	mejs$1.Utils.calculateTimeFormat = calculateTimeFormat;
	mejs$1.Utils.convertSMPTEtoSeconds = convertSMPTEtoSeconds;
	// src/js/utils/generate.js
	/**
	* Generate HTML for control button with inline SVG inside
	*
	* @param {String} playerId id for player
	* @param {String} ariaLabel text for aria-label attribute
	* @param {String} title text for title attribute
	* @param {String} iconSprite absolute path for the svg icon sprite
	* @param {Array} icons array of svg icons
	* @param {String} classPrefix prefix for css class
	* @param {String} [buttonClass=null] name for css class for button
	* @param {String} ariaDescribedby id for aria-describedby attribute
	* @return {String}
	*/
	function generateControlButton(playerId, ariaLabel, title, iconSprite, icons, classPrefix, buttonClass = null, ariaDescribedby = "", ariaPressed = null) {
		if (typeof playerId !== "string") throw new Error("`ariaControls` argument must be a string");
		if (typeof ariaLabel !== "string") throw new Error("`ariaLabel` argument must be a string");
		if (typeof title !== "string") throw new Error("`title` argument must be a string");
		if (typeof iconSprite !== "string") throw new Error("`iconSprite` argument must be a string");
		if (typeof ariaDescribedby !== "string") throw new Error("`ariaDescribedby` argument must be a string");
		if (!Array.isArray(icons)) throw new Error("`icons` argument must be an array");
		if (typeof classPrefix !== "string") throw new Error("`classPrefix` argument must be a string");
		return `<button ${buttonClass ? `class="${buttonClass}" ` : ""} type="button" aria-controls="${playerId}" title="${title}" aria-label="${ariaLabel}" ${ariaDescribedby !== "" ? `aria-describedby="${ariaDescribedby}" ` : ""} ${ariaPressed !== null ? `aria-pressed="${ariaPressed}"` : ""}>
			${icons.map((icon) => {
			return `<svg xmlns="http://www.w3.org/2000/svg" id="${playerId}-${icon}" class="${classPrefix}${icon}" aria-hidden="true" focusable="false">
				<use xlink:href="${iconSprite}#${icon}"></use>
			</svg>
`;
		}).join("")}
		</button>`;
	}
	mejs$1.Utils = mejs$1.Utils || {};
	mejs$1.Utils.generateControlButton = generateControlButton;
	// src/js/player.js
	mejs$1.mepIndex = 0;
	mejs$1.players = {};
	var config = {
		poster: "",
		showPosterWhenEnded: false,
		showPosterWhenPaused: false,
		defaultVideoWidth: 480,
		defaultVideoHeight: 270,
		videoWidth: -1,
		videoHeight: -1,
		defaultAudioWidth: 400,
		defaultAudioHeight: 40,
		defaultSeekBackwardInterval: (media) => media.getDuration() * .05,
		defaultSeekForwardInterval: (media) => media.getDuration() * .05,
		setDimensions: true,
		useMaxWidthForContainer: false,
		audioWidth: -1,
		audioHeight: -1,
		loop: false,
		autoRewind: true,
		enableAutosize: true,
		timeFormat: "",
		alwaysShowHours: false,
		showTimecodeFrameCount: false,
		framesPerSecond: 25,
		alwaysShowControls: false,
		hideVideoControlsOnLoad: false,
		hideVideoControlsOnPause: false,
		clickToPlayPause: true,
		controlsTimeoutDefault: 1500,
		controlsTimeoutMouseEnter: 2500,
		controlsTimeoutMouseLeave: 1e3,
		iPadUseNativeControls: false,
		iPhoneUseNativeControls: false,
		AndroidUseNativeControls: false,
		features: [
			"playpause",
			"current",
			"progress",
			"duration",
			"tracks",
			"volume",
			"fullscreen"
		],
		useDefaultControls: false,
		isVideo: true,
		stretching: "auto",
		classPrefix: "mejs__",
		enableKeyboard: true,
		pauseOtherPlayers: true,
		secondsDecimalLength: 0,
		customError: null,
		keyActions: [],
		hideScreenReaderTitle: false
	};
	mejs$1.MepDefaults = config;
	/**
	* Wrap a MediaElement object in player controls
	*
	* @constructor
	* @param {HTMLElement|String} node
	* @param {Object} o
	* @return {?MediaElementPlayer}
	*/
	var MediaElementPlayer = class MediaElementPlayer {
		constructor(node, o) {
			const t = this, element = typeof node === "string" ? import_document.default.getElementById(node) : node;
			if (!(t instanceof MediaElementPlayer)) return new MediaElementPlayer(element, o);
			t.node = t.media = element;
			if (!t.node) return;
			if (t.media.player) return t.media.player;
			t.hasFocus = false;
			t.controlsAreVisible = true;
			t.controlsEnabled = true;
			t.controlsTimer = null;
			t.currentMediaTime = 0;
			t.proxy = null;
			if (o === void 0) {
				const options = t.node.getAttribute("data-mejsoptions");
				o = options ? JSON.parse(options) : {};
			}
			t.options = Object.assign({}, config, o);
			if (t.options.loop && !t.media.getAttribute("loop")) {
				t.media.loop = true;
				t.node.loop = true;
			} else if (t.media.loop) t.options.loop = true;
			if (!t.options.timeFormat) {
				t.options.timeFormat = "mm:ss";
				if (t.options.alwaysShowHours) t.options.timeFormat = "hh:mm:ss";
				if (t.options.showTimecodeFrameCount) t.options.timeFormat += ":ff";
			}
			calculateTimeFormat(0, t.options, t.options.framesPerSecond || 25);
			t.id = `mep_${mejs$1.mepIndex++}`;
			mejs$1.players[t.id] = t;
			t.init();
			return t;
		}
		getElement(element) {
			return element;
		}
		init() {
			const t = this, playerOptions = Object.assign({}, t.options, {
				success: (media, domNode) => {
					t._meReady(media, domNode);
				},
				error: (e) => {
					t._handleError(e);
				}
			}), tagName = t.node.tagName.toLowerCase();
			t.isDynamic = tagName !== "audio" && tagName !== "video" && tagName !== "iframe";
			t.isVideo = t.isDynamic ? t.options.isVideo : tagName !== "audio" && t.options.isVideo;
			t.mediaFiles = null;
			t.trackFiles = null;
			t.media.addEventListener("rendererready", this.updateNode.bind(this));
			if (IS_IPAD && t.options.iPadUseNativeControls || IS_IPHONE && t.options.iPhoneUseNativeControls) {
				t.node.setAttribute("controls", true);
				if (IS_IPAD && t.node.getAttribute("autoplay")) t.play();
			} else if ((t.isVideo || !t.isVideo && (t.options.features.length || t.options.useDefaultControls)) && !(IS_ANDROID && t.options.AndroidUseNativeControls)) {
				t.node.removeAttribute("controls");
				const videoPlayerTitle = t.isVideo ? i18n.t("mejs.video-player") : i18n.t("mejs.audio-player");
				if (!t.options.hideScreenReaderTitle) {
					const offscreen = import_document.default.createElement("span");
					offscreen.className = `${t.options.classPrefix}offscreen`;
					offscreen.innerText = videoPlayerTitle;
					t.media.parentNode.insertBefore(offscreen, t.media);
				}
				t.container = import_document.default.createElement("div");
				t.getElement(t.container).id = t.id;
				t.getElement(t.container).className = `${t.options.classPrefix}container ${t.options.classPrefix}container-keyboard-inactive ${t.media.className}`;
				t.getElement(t.container).tabIndex = 0;
				t.getElement(t.container).setAttribute("role", "application");
				t.getElement(t.container).setAttribute("aria-label", videoPlayerTitle);
				t.getElement(t.container).innerHTML = `<div class="${t.options.classPrefix}inner"><div class="${t.options.classPrefix}mediaelement"></div><div class="${t.options.classPrefix}layers"></div><div class="${t.options.classPrefix}controls"></div></div>`;
				t.getElement(t.container).addEventListener("focus", (e) => {
					if (!t.controlsAreVisible && !t.hasFocus && t.controlsEnabled) {
						t.showControls(true);
						const btnSelector = isNodeAfter(e.relatedTarget, t.getElement(t.container)) ? `.${t.options.classPrefix}controls .${t.options.classPrefix}button:last-child > button` : `.${t.options.classPrefix}playpause-button > button`;
						t.getElement(t.container).querySelector(btnSelector).focus();
					}
				});
				t.node.parentNode.insertBefore(t.getElement(t.container), t.node);
				if (!t.options.features.length && !t.options.useDefaultControls) {
					t.getElement(t.container).style.background = "transparent";
					t.getElement(t.container).querySelector(`.${t.options.classPrefix}controls`).style.display = "none";
				}
				if (t.isVideo && t.options.stretching === "fill" && !hasClass(t.getElement(t.container).parentNode, `${t.options.classPrefix}fill-container`)) {
					t.outerContainer = t.media.parentNode;
					const wrapper = import_document.default.createElement("div");
					wrapper.className = `${t.options.classPrefix}fill-container`;
					t.getElement(t.container).parentNode.insertBefore(wrapper, t.getElement(t.container));
					wrapper.appendChild(t.getElement(t.container));
				}
				if (IS_ANDROID) addClass(t.getElement(t.container), `${t.options.classPrefix}android`);
				if (IS_IOS) addClass(t.getElement(t.container), `${t.options.classPrefix}ios`);
				if (IS_IPAD) addClass(t.getElement(t.container), `${t.options.classPrefix}ipad`);
				if (IS_IPHONE) addClass(t.getElement(t.container), `${t.options.classPrefix}iphone`);
				addClass(t.getElement(t.container), t.isVideo ? `${t.options.classPrefix}video` : `${t.options.classPrefix}audio`);
				t.getElement(t.container).querySelector(`.${t.options.classPrefix}mediaelement`).appendChild(t.node);
				t.media.player = t;
				t.controls = t.getElement(t.container).querySelector(`.${t.options.classPrefix}controls`);
				t.layers = t.getElement(t.container).querySelector(`.${t.options.classPrefix}layers`);
				const tagType = t.isVideo ? "video" : "audio", capsTagName = tagType.substring(0, 1).toUpperCase() + tagType.substring(1);
				if (t.options[tagType + "Width"] > 0 || t.options[tagType + "Width"].toString().indexOf("%") > -1) t.width = t.options[tagType + "Width"];
				else if (t.node.style.width !== "" && t.node.style.width !== null) t.width = t.node.style.width;
				else if (t.node.getAttribute("width")) t.width = t.node.getAttribute("width");
				else t.width = t.options["default" + capsTagName + "Width"];
				if (t.options[tagType + "Height"] > 0 || t.options[tagType + "Height"].toString().indexOf("%") > -1) t.height = t.options[tagType + "Height"];
				else if (t.node.style.height !== "" && t.node.style.height !== null) t.height = t.node.style.height;
				else if (t.node.getAttribute("height")) t.height = t.node.getAttribute("height");
				else t.height = t.options["default" + capsTagName + "Height"];
				t.initialAspectRatio = t.height >= t.width ? t.width / t.height : t.height / t.width;
				t.setPlayerSize(t.width, t.height);
			} else if (!t.isVideo && !t.options.features.length && !t.options.useDefaultControls) t.node.style.display = "none";
			playerOptions.pluginWidth = t.width;
			playerOptions.pluginHeight = t.height;
			mejs$1.MepDefaults = playerOptions;
			new MediaElement(t.media, playerOptions, t.mediaFiles);
			if (t.getElement(t.container) !== void 0 && t.options.features.length && t.controlsAreVisible && !t.options.hideVideoControlsOnLoad) {
				const event = createEvent("controlsshown", t.getElement(t.container));
				t.getElement(t.container).dispatchEvent(event);
			}
		}
		/**
		* Update the node references when a renderer was created, so features like tracks
		* are querying the correct node. Otherwise for example the track files can't be found.
		*
		* TODO: The features should look for the current active renderer instead of the node.
		* This current way has still a bug, when we switch between renderers that are already created.
		*
		* @param event event with renderer node as detail when renderer was created
		*/
		updateNode(event) {
			let node, iframeId;
			const mediaElement = Object.prototype.hasOwnProperty.call(event.detail.target, "mediaElement") ? event.detail.target.mediaElement : event.detail.target;
			const originalNode = mediaElement.originalNode;
			if (event.detail.isIframe) {
				iframeId = mediaElement.renderer.id;
				node = mediaElement.querySelector(`#${iframeId}`);
				node.style.position = "absolute";
				if (originalNode.style.maxWidth) node.style.maxWidth = originalNode.style.maxWidth;
			} else node = event.detail.target;
			this.domNode = node;
			this.node = node;
		}
		showControls(doAnimation) {
			const t = this;
			doAnimation = doAnimation === void 0 || doAnimation;
			if (t.controlsAreVisible || !t.isVideo) return;
			if (doAnimation) {
				fadeIn(t.getElement(t.controls), 200, () => {
					removeClass(t.getElement(t.controls), `${t.options.classPrefix}offscreen`);
					const event = createEvent("controlsshown", t.getElement(t.container));
					t.getElement(t.container).dispatchEvent(event);
				});
				const controls = t.getElement(t.container).querySelectorAll(`.${t.options.classPrefix}control`);
				for (let i = 0, total = controls.length; i < total; i++) fadeIn(controls[i], 200, () => {
					removeClass(controls[i], `${t.options.classPrefix}offscreen`);
				});
			} else {
				removeClass(t.getElement(t.controls), `${t.options.classPrefix}offscreen`);
				t.getElement(t.controls).style.display = "";
				t.getElement(t.controls).style.opacity = 1;
				const controls = t.getElement(t.container).querySelectorAll(`.${t.options.classPrefix}control`);
				for (let i = 0, total = controls.length; i < total; i++) {
					removeClass(controls[i], `${t.options.classPrefix}offscreen`);
					controls[i].style.display = "";
				}
				const event = createEvent("controlsshown", t.getElement(t.container));
				t.getElement(t.container).dispatchEvent(event);
			}
			t.controlsAreVisible = true;
			t.setControlsSize();
		}
		hideControls(doAnimation, forceHide) {
			const t = this;
			doAnimation = doAnimation === void 0 || doAnimation;
			if (forceHide !== true && (!t.controlsAreVisible || t.options.alwaysShowControls || t.paused && t.readyState === 4 && (!t.options.hideVideoControlsOnLoad && t.currentTime <= 0 || !t.options.hideVideoControlsOnPause && t.currentTime > 0) || t.isVideo && !t.options.hideVideoControlsOnLoad && !t.readyState || t.ended)) return;
			if (doAnimation) {
				fadeOut(t.getElement(t.controls), 200, () => {
					addClass(t.getElement(t.controls), `${t.options.classPrefix}offscreen`);
					t.getElement(t.controls).style.display = "";
					const event = createEvent("controlshidden", t.getElement(t.container));
					t.getElement(t.container).dispatchEvent(event);
				});
				const controls = t.getElement(t.container).querySelectorAll(`.${t.options.classPrefix}control`);
				for (let i = 0, total = controls.length; i < total; i++) fadeOut(controls[i], 200, () => {
					addClass(controls[i], `${t.options.classPrefix}offscreen`);
					controls[i].style.display = "";
				});
			} else {
				addClass(t.getElement(t.controls), `${t.options.classPrefix}offscreen`);
				t.getElement(t.controls).style.display = "";
				t.getElement(t.controls).style.opacity = 0;
				const controls = t.getElement(t.container).querySelectorAll(`.${t.options.classPrefix}control`);
				for (let i = 0, total = controls.length; i < total; i++) {
					addClass(controls[i], `${t.options.classPrefix}offscreen`);
					controls[i].style.display = "";
				}
				const event = createEvent("controlshidden", t.getElement(t.container));
				t.getElement(t.container).dispatchEvent(event);
			}
			t.controlsAreVisible = false;
		}
		startControlsTimer(timeout) {
			const t = this;
			timeout = typeof timeout !== "undefined" ? timeout : t.options.controlsTimeoutDefault;
			t.killControlsTimer("start");
			t.controlsTimer = setTimeout(() => {
				t.hideControls();
				t.killControlsTimer("hide");
			}, timeout);
		}
		killControlsTimer() {
			const t = this;
			if (t.controlsTimer !== null) {
				clearTimeout(t.controlsTimer);
				delete t.controlsTimer;
				t.controlsTimer = null;
			}
		}
		disableControls() {
			const t = this;
			t.killControlsTimer();
			t.controlsEnabled = false;
			t.hideControls(false, true);
		}
		enableControls() {
			const t = this;
			t.controlsEnabled = true;
			t.showControls(false);
		}
		_setDefaultPlayer() {
			const t = this;
			if (t.proxy) t.proxy.pause();
			t.proxy = new DefaultPlayer(t);
			t.media.addEventListener("loadedmetadata", () => {
				if (t.getCurrentTime() > 0 && t.currentMediaTime > 0) {
					t.setCurrentTime(t.currentMediaTime);
					if (!IS_IOS && !IS_ANDROID) t.play();
				}
			});
		}
		/**
		* Set up all controls and events
		*
		* @param media
		* @param domNode
		* @private
		*/
		_meReady(media, domNode) {
			const t = this, autoplayAttr = domNode.getAttribute("autoplay"), autoplay = !(autoplayAttr === void 0 || autoplayAttr === null || autoplayAttr === "false"), isNative = media.rendererName !== null && /(native|html5)/i.test(media.rendererName);
			if (t.getElement(t.controls)) t.enableControls();
			if (t.getElement(t.container) && t.getElement(t.container).querySelector(`.${t.options.classPrefix}overlay-play`)) t.getElement(t.container).querySelector(`.${t.options.classPrefix}overlay-play`).style.display = "";
			if (t.created) return;
			t.created = true;
			t.media = media;
			t.domNode = domNode;
			if (!(IS_ANDROID && t.options.AndroidUseNativeControls) && !(IS_IPAD && t.options.iPadUseNativeControls) && !(IS_IPHONE && t.options.iPhoneUseNativeControls)) {
				if (!t.isVideo && !t.options.features.length && !t.options.useDefaultControls) {
					if (autoplay && isNative) t.play();
					if (t.options.success) {
						if (typeof t.options.success === "string") import_window.default[t.options.success](t.media, t.domNode, t);
						else t.options.success(t.media, t.domNode, t);
					}
					return;
				}
				t.featurePosition = {};
				t._setDefaultPlayer();
				t.buildposter(t, t.getElement(t.controls), t.getElement(t.layers), t.media);
				t.buildkeyboard(t, t.getElement(t.controls), t.getElement(t.layers), t.media);
				t.buildoverlays(t, t.getElement(t.controls), t.getElement(t.layers), t.media);
				if (t.options.useDefaultControls) {
					const defaultControls = [
						"playpause",
						"current",
						"progress",
						"duration",
						"tracks",
						"volume",
						"fullscreen"
					];
					t.options.features = defaultControls.concat(t.options.features.filter((item) => defaultControls.indexOf(item) === -1));
				}
				t.buildfeatures(t, t.getElement(t.controls), t.getElement(t.layers), t.media);
				const event = createEvent("controlsready", t.getElement(t.container));
				t.getElement(t.container).dispatchEvent(event);
				t.setPlayerSize(t.width, t.height);
				t.setControlsSize();
				if (t.isVideo) {
					t.clickToPlayPauseCallback = () => {
						if (t.options.clickToPlayPause) {
							const button = t.getElement(t.container).querySelector(`.${t.options.classPrefix}overlay-button`), pressed = button.getAttribute("aria-pressed");
							if (t.paused && pressed) t.pause();
							else if (t.paused) t.play();
							else t.pause();
							button.setAttribute("aria-pressed", !pressed);
							t.getElement(t.container).focus();
						}
					};
					t.createIframeLayer();
					t.media.addEventListener("click", t.clickToPlayPauseCallback);
					if ((IS_ANDROID || IS_IOS) && !t.options.alwaysShowControls) t.node.addEventListener("touchstart", () => {
						if (t.controlsAreVisible) t.hideControls(false);
						else if (t.controlsEnabled) t.showControls(false);
					}, SUPPORT_PASSIVE_EVENT ? { passive: true } : false);
					else {
						t.getElement(t.container).addEventListener("mouseenter", () => {
							if (t.controlsEnabled) {
								if (!t.options.alwaysShowControls) {
									t.killControlsTimer("enter");
									t.showControls();
									t.startControlsTimer(t.options.controlsTimeoutMouseEnter);
								}
							}
						});
						t.getElement(t.container).addEventListener("mousemove", () => {
							if (t.controlsEnabled) {
								if (!t.controlsAreVisible) t.showControls();
								if (!t.options.alwaysShowControls) t.startControlsTimer(t.options.controlsTimeoutMouseEnter);
							}
						});
						t.getElement(t.container).addEventListener("mouseleave", () => {
							if (t.controlsEnabled) {
								if (!t.paused && !t.options.alwaysShowControls) t.startControlsTimer(t.options.controlsTimeoutMouseLeave);
							}
						});
					}
					if (t.options.hideVideoControlsOnLoad) t.hideControls(false);
					if (t.options.enableAutosize) t.media.addEventListener("loadedmetadata", (e) => {
						const target = e !== void 0 ? e.detail.target || e.target : t.media;
						if (t.options.videoHeight <= 0 && !t.domNode.getAttribute("height") && !t.domNode.style.height && target !== null && !isNaN(target.videoHeight)) {
							t.setPlayerSize(target.videoWidth, target.videoHeight);
							t.setControlsSize();
							t.media.setSize(target.videoWidth, target.videoHeight);
						}
					});
				}
				t.media.addEventListener("play", () => {
					t.hasFocus = true;
					for (const playerIndex in mejs$1.players) if (Object.prototype.hasOwnProperty.call(mejs$1.players, playerIndex)) {
						const p = mejs$1.players[playerIndex];
						if (p.id !== t.id && t.options.pauseOtherPlayers && !p.paused && !p.ended && p.options.ignorePauseOtherPlayersOption !== true) {
							p.pause();
							p.hasFocus = false;
						}
					}
					if (!(IS_ANDROID || IS_IOS) && !t.options.alwaysShowControls && t.isVideo) t.hideControls();
				});
				t.media.addEventListener("ended", () => {
					if (t.options.autoRewind) try {
						t.setCurrentTime(0);
						setTimeout(() => {
							const loadingElement = t.getElement(t.container).querySelector(`.${t.options.classPrefix}overlay-loading`);
							if (loadingElement && loadingElement.parentNode) loadingElement.parentNode.style.display = "none";
						}, 20);
					} catch (exp) {}
					t.pause();
					if (t.setProgressRail) t.setProgressRail();
					if (t.setCurrentRail) t.setCurrentRail();
					if (t.options.loop) t.play();
					else if (!t.options.alwaysShowControls && t.controlsEnabled) t.showControls();
				});
				t.media.addEventListener("loadedmetadata", () => {
					calculateTimeFormat(t.getDuration(), t.options, t.options.framesPerSecond || 25);
					if (t.updateDuration) t.updateDuration();
					if (t.updateCurrent) t.updateCurrent();
					if (!t.isFullScreen) {
						t.setPlayerSize(t.width, t.height);
						t.setControlsSize();
					}
				});
				let duration = null;
				t.media.addEventListener("timeupdate", () => {
					if (!isNaN(t.getDuration()) && duration !== t.getDuration()) {
						duration = t.getDuration();
						calculateTimeFormat(duration, t.options, t.options.framesPerSecond || 25);
						if (t.updateDuration) t.updateDuration();
						if (t.updateCurrent) t.updateCurrent();
						t.setControlsSize();
					}
				});
				if (t.options.enableKeyboard) t.getElement(t.container).addEventListener("keydown", function(e) {
					const keyCode = e.keyCode || e.which || 0;
					if (e.target === t.container && keyCode === 13) {
						if (t.paused) t.play();
						else t.pause();
					}
				});
				t.getElement(t.container).addEventListener("click", function(e) {
					addClass(e.currentTarget, `${t.options.classPrefix}container-keyboard-inactive`);
				});
				t.getElement(t.container).addEventListener("focusin", function(e) {
					removeClass(e.currentTarget, `${t.options.classPrefix}container-keyboard-inactive`);
					if (t.isVideo && !IS_ANDROID && !IS_IOS && t.controlsEnabled && !t.options.alwaysShowControls) {
						t.killControlsTimer("enter");
						t.showControls();
						t.startControlsTimer(t.options.controlsTimeoutMouseEnter);
					}
				});
				t.getElement(t.container).addEventListener("focusout", (e) => {
					setTimeout(() => {
						if (e.relatedTarget) {
							if (t.keyboardAction && !e.relatedTarget.closest(`.${t.options.classPrefix}container`)) {
								t.keyboardAction = false;
								if (t.isVideo && !t.options.alwaysShowControls && !t.paused) t.startControlsTimer(t.options.controlsTimeoutMouseLeave);
							}
						}
					}, 0);
				});
				setTimeout(() => {
					t.setPlayerSize(t.width, t.height);
					t.setControlsSize();
				}, 0);
				t.globalResizeCallback = () => {
					if (t.isFullScreen || HAS_TRUE_NATIVE_FULLSCREEN && import_document.default.webkitIsFullScreen) t.setPlayerSize(screen.width, screen.height);
					else t.setPlayerSize(t.width, t.height);
					t.setControlsSize();
				};
				t.globalBind("resize", t.globalResizeCallback);
			}
			if (autoplay && isNative) t.play();
			if (t.options.success) {
				if (typeof t.options.success === "string") import_window.default[t.options.success](t.media, t.domNode, t);
				else t.options.success(t.media, t.domNode, t);
			}
		}
		/**
		*
		* @param {CustomEvent} e
		* @param {MediaElement} media
		* @param {HTMLElement} node
		* @private
		*/
		_handleError(e, media, node) {
			const t = this, play = t.getElement(t.layers).querySelector(`.${t.options.classPrefix}overlay-play`);
			if (play) play.style.display = "none";
			if (t.options.error) t.options.error(e, media, node);
			if (t.getElement(t.container).querySelector(`.${t.options.classPrefix}cannotplay`)) t.getElement(t.container).querySelector(`.${t.options.classPrefix}cannotplay`).remove();
			const errorContainer = import_document.default.createElement("div");
			errorContainer.className = `${t.options.classPrefix}cannotplay`;
			errorContainer.style.width = "100%";
			errorContainer.style.height = "100%";
			let errorContent = typeof t.options.customError === "function" ? t.options.customError(t.media, t.media.originalNode) : t.options.customError, imgError = "";
			if (!errorContent) {
				const poster = t.media.originalNode.getAttribute("poster");
				if (poster) imgError = `<img src="${poster}" alt="${mejs$1.i18n.t("mejs.download-file")}">`;
				if (e.message) errorContent = `<p>${e.message}</p>`;
				if (e.urls) for (let i = 0, total = e.urls.length; i < total; i++) {
					const url = e.urls[i];
					errorContent += `<a href="${url.src}" data-type="${url.type}"><span>${mejs$1.i18n.t("mejs.download-file")}: ${url.src}</span></a>`;
				}
			}
			if (errorContent && t.getElement(t.layers).querySelector(`.${t.options.classPrefix}overlay-error`)) {
				errorContainer.innerHTML = errorContent;
				t.getElement(t.layers).querySelector(`.${t.options.classPrefix}overlay-error`).innerHTML = `${imgError}${errorContainer.outerHTML}`;
				t.getElement(t.layers).querySelector(`.${t.options.classPrefix}overlay-error`).parentNode.style.display = "block";
			}
			if (t.controlsEnabled) t.disableControls();
		}
		setPlayerSize(width, height) {
			const t = this;
			if (!t.options.setDimensions) return false;
			if (typeof width !== "undefined") t.width = width;
			if (typeof height !== "undefined") t.height = height;
			if (t.isFullScreen || HAS_TRUE_NATIVE_FULLSCREEN && import_document.default.webkitIsFullScreen) {
				t.setDimensions(t.width, t.height);
				return;
			}
			switch (t.options.stretching) {
				case "fill":
					if (t.isVideo) t.setFillMode();
					else t.setDimensions(t.width, t.height);
					break;
				case "responsive":
					t.setResponsiveMode();
					break;
				case "none":
					t.setDimensions(t.width, t.height);
					break;
				default: if (t.hasFluidMode() === true) t.setResponsiveMode();
				else t.setDimensions(t.width, t.height);
			}
		}
		hasFluidMode() {
			const t = this;
			return t.height.toString().indexOf("%") !== -1 || t.node && t.node.style.maxWidth && t.node.style.maxWidth !== "none" && t.node.style.maxWidth !== t.width || t.node && t.node.currentStyle && t.node.currentStyle.maxWidth === "100%";
		}
		setResponsiveMode() {
			const t = this, parent = (() => {
				let parentEl, el = t.getElement(t.container);
				while (el) {
					try {
						if (IS_FIREFOX && el.tagName.toLowerCase() === "html" && import_window.default.self !== import_window.default.top && import_window.default.frameElement !== null) return import_window.default.frameElement;
						else parentEl = el.parentElement;
					} catch (e) {
						parentEl = el.parentElement;
					}
					if (parentEl && visible(parentEl)) return parentEl;
					el = parentEl;
				}
				return null;
			})(), parentStyles = parent ? getComputedStyle(parent, null) : getComputedStyle(import_document.default.body, null), nativeWidth = (() => {
				if (t.isVideo) {
					if (t.node.videoWidth && t.node.videoWidth > 0) return t.node.videoWidth;
					else if (t.node.getAttribute("width")) return t.node.getAttribute("width");
					else return t.options.defaultVideoWidth;
				} else return t.options.defaultAudioWidth;
			})(), nativeHeight = (() => {
				if (t.isVideo) {
					if (t.node.videoHeight && t.node.videoHeight > 0) return t.node.videoHeight;
					else if (t.node.getAttribute("height")) return t.node.getAttribute("height");
					else return t.options.defaultVideoHeight;
				} else return t.options.defaultAudioHeight;
			})(), aspectRatio = (() => {
				if (!t.options.enableAutosize) return t.initialAspectRatio;
				let ratio = 1;
				if (!t.isVideo) return ratio;
				if (t.node.videoWidth && t.node.videoWidth > 0 && t.node.videoHeight && t.node.videoHeight > 0) ratio = t.height >= t.width ? t.node.videoWidth / t.node.videoHeight : t.node.videoHeight / t.node.videoWidth;
				else ratio = t.initialAspectRatio;
				if (isNaN(ratio) || ratio < .01 || ratio > 100) ratio = 1;
				return ratio;
			})(), parentHeight = parseFloat(parentStyles.height);
			let newHeight, parentWidth = parseFloat(parentStyles.width);
			if (t.isVideo) {
				if (t.height === "100%" && t.width === "100%") newHeight = parentHeight;
				else if (t.height === "100%") newHeight = parseFloat(parentWidth * nativeHeight / nativeWidth, 10);
				else newHeight = t.height >= t.width ? parseFloat(parentWidth / aspectRatio, 10) : parseFloat(parentWidth * aspectRatio, 10);
			} else newHeight = nativeHeight;
			if (newHeight <= t.container.querySelector(`.${t.options.classPrefix}inner`).offsetHeight) newHeight = t.container.querySelector(`.${t.options.classPrefix}inner`).offsetHeight;
			if (isNaN(newHeight)) newHeight = parentHeight;
			if (t.getElement(t.container).parentNode.length > 0 && t.getElement(t.container).parentNode.tagName.toLowerCase() === "body") {
				parentWidth = import_window.default.innerWidth || import_document.default.documentElement.clientWidth || import_document.default.body.clientWidth;
				newHeight = import_window.default.innerHeight || import_document.default.documentElement.clientHeight || import_document.default.body.clientHeight;
			}
			if (newHeight && parentWidth) {
				t.getElement(t.container).style.width = `${parentWidth}px`;
				t.getElement(t.container).style.height = `${newHeight}px`;
				t.node.style.width = "100%";
				t.node.style.height = "100%";
				if (t.isVideo && t.media.setSize) t.media.setSize(parentWidth, newHeight);
				if (newHeight <= t.container.querySelector(`.${t.options.classPrefix}inner`).offsetHeight) {
					t.node.style.width = "auto";
					t.node.style.height = "auto";
				}
				const layerChildren = t.getElement(t.layers).children;
				for (let i = 0, total = layerChildren.length; i < total; i++) {
					layerChildren[i].style.width = "100%";
					layerChildren[i].style.height = "100%";
				}
			}
		}
		setFillMode() {
			const t = this;
			const isIframe = import_window.default.self !== import_window.default.top && import_window.default.frameElement !== null;
			const parent = (() => {
				let parentEl, el = t.getElement(t.container);
				while (el) {
					try {
						if (IS_FIREFOX && el.tagName.toLowerCase() === "html" && import_window.default.self !== import_window.default.top && import_window.default.frameElement !== null) return import_window.default.frameElement;
						else parentEl = el.parentElement;
					} catch (e) {
						parentEl = el.parentElement;
					}
					if (parentEl && visible(parentEl)) return parentEl;
					el = parentEl;
				}
				return null;
			})();
			let parentStyles = parent ? getComputedStyle(parent, null) : getComputedStyle(import_document.default.body, null);
			if (t.node.style.height !== "none" && t.node.style.height !== t.height) t.node.style.height = "auto";
			if (t.node.style.maxWidth !== "none" && t.node.style.maxWidth !== t.width) t.node.style.maxWidth = "none";
			if (t.node.style.maxHeight !== "none" && t.node.style.maxHeight !== t.height) t.node.style.maxHeight = "none";
			if (t.node.currentStyle) {
				if (t.node.currentStyle.height === "100%") t.node.currentStyle.height = "auto";
				if (t.node.currentStyle.maxWidth === "100%") t.node.currentStyle.maxWidth = "none";
				if (t.node.currentStyle.maxHeight === "100%") t.node.currentStyle.maxHeight = "none";
			}
			if (!isIframe && !parseFloat(parentStyles.width)) parent.style.width = `${t.media.offsetWidth}px`;
			if (!isIframe && !parseFloat(parentStyles.height)) parent.style.height = `${t.media.offsetHeight}px`;
			parentStyles = getComputedStyle(parent);
			const parentWidth = parseFloat(parentStyles.width), parentHeight = parseFloat(parentStyles.height);
			t.setDimensions("100%", "100%");
			const poster = t.getElement(t.container).querySelector(`.${t.options.classPrefix}poster>img`);
			if (poster) poster.style.display = "";
			const targetElement = t.getElement(t.container).querySelectorAll("object, embed, iframe, video"), initHeight = parseFloat(t.height, 10), initWidth = parseFloat(t.width, 10), scaleX1 = parentWidth, scaleY1 = initHeight * parentWidth / initWidth, scaleX2 = initWidth * parentHeight / initHeight, scaleY2 = parentHeight, bScaleOnWidth = scaleX2 > parentWidth === false, finalWidth = bScaleOnWidth ? Math.floor(scaleX1) : Math.floor(scaleX2), finalHeight = bScaleOnWidth ? Math.floor(scaleY1) : Math.floor(scaleY2), width = bScaleOnWidth ? `${parentWidth}px` : `${finalWidth}px`, height = bScaleOnWidth ? `${finalHeight}px` : `${parentHeight}px`;
			for (let i = 0, total = targetElement.length; i < total; i++) {
				targetElement[i].style.height = height;
				targetElement[i].style.width = width;
				if (t.media.setSize) t.media.setSize(width, height);
				targetElement[i].style.marginLeft = `${Math.floor((parentWidth - finalWidth) / 2)}px`;
				targetElement[i].style.marginTop = 0;
			}
		}
		setDimensions(width, height) {
			const t = this;
			width = isString(width) && width.indexOf("%") > -1 ? width : `${parseFloat(width)}px`;
			height = isString(height) && height.indexOf("%") > -1 ? height : `${parseFloat(height)}px`;
			if (t.options.useMaxWidthForContainer) t.getElement(t.container).style.maxWidth = width;
			else t.getElement(t.container).style.width = width;
			t.getElement(t.container).style.height = height;
			const isNative = t.media.rendererName !== null && /(html5|native)/i.test(t.media.rendererName);
			if ((t.isFullScreen || HAS_TRUE_NATIVE_FULLSCREEN && import_document.default.webkitIsFullScreen) && !isNative) {
				if (t.options.useMaxWidthForContainer) t.node.style.maxWidth = width;
				else t.node.style.width = width;
				t.node.style.height = height;
			}
			const layers = t.getElement(t.layers).children;
			for (let i = 0, total = layers.length; i < total; i++) {
				layers[i].style.width = width;
				layers[i].style.height = height;
			}
		}
		setControlsSize() {
			const t = this;
			if (!visible(t.getElement(t.container))) return;
			if (!(t.rail && visible(t.rail))) {
				const children = t.getElement(t.controls).children;
				let minWidth = 0;
				for (let i = 0, total = children.length; i < total; i++) minWidth += children[i].offsetWidth;
				t.getElement(t.container).style.minWidth = `${minWidth}px`;
			}
		}
		/**
		* Add featured control element and cache its position in case features are reset
		*
		* @param {HTMLElement} element
		* @param {String} key
		*/
		addControlElement(element, key) {
			const t = this;
			if (t.featurePosition[key] !== void 0) {
				const child = t.getElement(t.controls).children[t.featurePosition[key] - 1];
				child.parentNode.insertBefore(element, child.nextSibling);
			} else {
				t.getElement(t.controls).appendChild(element);
				const children = t.getElement(t.controls).children;
				for (let i = 0, total = children.length; i < total; i++) if (element === children[i]) {
					t.featurePosition[key] = i;
					break;
				}
			}
		}
		/**
		* Append layer to manipulate `<iframe>` elements safely.
		*
		* This allows the user to trigger events properly given that mouse/click don't get lost in the `<iframe>`.
		*/
		createIframeLayer() {
			const t = this;
			if (t.isVideo && t.media.rendererName !== null && t.media.rendererName.indexOf("iframe") > -1 && !import_document.default.getElementById(`${t.media.id}-iframe-overlay`)) {
				const layer = import_document.default.createElement("div"), target = import_document.default.getElementById(`${t.media.id}_${t.media.rendererName}`);
				layer.id = `${t.media.id}-iframe-overlay`;
				layer.className = `${t.options.classPrefix}iframe-overlay`;
				layer.addEventListener("click", (e) => {
					if (t.options.clickToPlayPause) {
						if (t.paused) t.play();
						else t.pause();
						e.preventDefault();
						e.stopPropagation();
					}
				});
				target.parentNode.insertBefore(layer, target);
			}
		}
		resetSize() {
			const t = this;
			setTimeout(() => {
				t.setPlayerSize(t.width, t.height);
				t.setControlsSize();
			}, 50);
		}
		setPoster(url) {
			const t = this;
			if (t.getElement(t.container)) {
				let posterDiv = t.getElement(t.container).querySelector(`.${t.options.classPrefix}poster`);
				if (!posterDiv) {
					posterDiv = import_document.default.createElement("div");
					posterDiv.className = `${t.options.classPrefix}poster ${t.options.classPrefix}layer`;
					t.getElement(t.layers).appendChild(posterDiv);
				}
				let posterImg = posterDiv.querySelector("img");
				if (!posterImg && url) {
					posterImg = import_document.default.createElement("img");
					posterImg.alt = "";
					posterImg.className = `${t.options.classPrefix}poster-img`;
					posterImg.width = "100%";
					posterImg.height = "100%";
					posterDiv.style.display = "";
					posterDiv.appendChild(posterImg);
				}
				if (url) {
					posterImg.setAttribute("src", url);
					posterDiv.style.backgroundImage = `url("${url}")`;
					posterDiv.style.display = "";
				} else if (posterImg) {
					posterDiv.style.backgroundImage = "none";
					posterDiv.style.display = "none";
					posterImg.remove();
				} else posterDiv.style.display = "none";
			} else if (IS_IPAD && t.options.iPadUseNativeControls || IS_IPHONE && t.options.iPhoneUseNativeControls || IS_ANDROID && t.options.AndroidUseNativeControls) t.media.originalNode.poster = url;
		}
		changeSkin(className) {
			const t = this;
			t.getElement(t.container).className = `${t.options.classPrefix}container ${className}`;
			t.setPlayerSize(t.width, t.height);
			t.setControlsSize();
		}
		globalBind(events, callback) {
			const t = this, doc = t.node ? t.node.ownerDocument : import_document.default;
			events = splitEvents(events, t.id);
			if (events.d) {
				const eventList = events.d.split(" ");
				for (let i = 0, total = eventList.length; i < total; i++) eventList[i].split(".").reduce(function(part, e) {
					doc.addEventListener(e, callback, false);
					return e;
				}, "");
			}
			if (events.w) {
				const eventList = events.w.split(" ");
				for (let i = 0, total = eventList.length; i < total; i++) eventList[i].split(".").reduce(function(part, e) {
					import_window.default.addEventListener(e, callback, false);
					return e;
				}, "");
			}
		}
		globalUnbind(events, callback) {
			const t = this, doc = t.node ? t.node.ownerDocument : import_document.default;
			events = splitEvents(events, t.id);
			if (events.d) {
				const eventList = events.d.split(" ");
				for (let i = 0, total = eventList.length; i < total; i++) eventList[i].split(".").reduce(function(part, e) {
					doc.removeEventListener(e, callback, false);
					return e;
				}, "");
			}
			if (events.w) {
				const eventList = events.w.split(" ");
				for (let i = 0, total = eventList.length; i < total; i++) eventList[i].split(".").reduce(function(part, e) {
					import_window.default.removeEventListener(e, callback, false);
					return e;
				}, "");
			}
		}
		buildfeatures(player, controls, layers, media) {
			const t = this;
			for (let i = 0, total = t.options.features.length; i < total; i++) {
				const feature = t.options.features[i];
				if (t[`build${feature}`]) try {
					t[`build${feature}`](player, controls, layers, media);
				} catch (e) {
					console.error(`error building ${feature}`, e);
				}
			}
		}
		buildposter(player, controls, layers, media) {
			const t = this, poster = import_document.default.createElement("div");
			poster.className = `${t.options.classPrefix}poster ${t.options.classPrefix}layer`;
			layers.appendChild(poster);
			let posterUrl = media.originalNode.getAttribute("poster");
			if (player.options.poster !== "") {
				if (posterUrl && IS_IOS) media.originalNode.removeAttribute("poster");
				posterUrl = player.options.poster;
			}
			if (posterUrl) t.setPoster(posterUrl);
			else if (t.media.renderer !== null && typeof t.media.renderer.getPosterUrl === "function") t.setPoster(t.media.renderer.getPosterUrl());
			else poster.style.display = "none";
			media.addEventListener("play", () => {
				poster.style.display = "none";
			});
			media.addEventListener("playing", () => {
				poster.style.display = "none";
			});
			if (player.options.showPosterWhenEnded && player.options.autoRewind) media.addEventListener("ended", () => {
				poster.style.display = "";
			});
			media.addEventListener("error", () => {
				poster.style.display = "none";
			});
			if (player.options.showPosterWhenPaused) media.addEventListener("pause", () => {
				if (!player.ended) poster.style.display = "";
			});
		}
		buildoverlays(player, controls, layers, media) {
			if (!player.isVideo) return;
			const t = this, loading = import_document.default.createElement("div"), error = import_document.default.createElement("div"), bigPlay = import_document.default.createElement("div");
			loading.style.display = "none";
			loading.className = `${t.options.classPrefix}overlay ${t.options.classPrefix}layer`;
			loading.innerHTML = `<div class="${t.options.classPrefix}overlay-loading"><div class="${t.options.classPrefix}overlay-loading-bg-img">
					<svg xmlns="http://www.w3.org/2000/svg">
						<use xlink:href="${t.media.options.iconSprite}#icon-loading-spinner"></use>
					</svg>
				</div></div>`;
			layers.appendChild(loading);
			error.style.display = "none";
			error.className = `${t.options.classPrefix}overlay ${t.options.classPrefix}layer`;
			error.innerHTML = `<div class="${t.options.classPrefix}overlay-error"></div>`;
			layers.appendChild(error);
			bigPlay.className = `${t.options.classPrefix}overlay ${t.options.classPrefix}layer ${t.options.classPrefix}overlay-play`;
			bigPlay.innerHTML = generateControlButton(t.id, i18n.t("mejs.play"), i18n.t("mejs.play"), `${t.media.options.iconSprite}`, ["icon-overlay-play"], `${t.options.classPrefix}`, `${t.options.classPrefix}overlay-button`, "", false);
			bigPlay.addEventListener("click", () => {
				if (t.options.clickToPlayPause) {
					const button = t.getElement(t.container).querySelector(`.${t.options.classPrefix}overlay-button`), pressed = button.getAttribute("aria-pressed");
					if (t.paused) t.play();
					else t.pause();
					button.setAttribute("aria-pressed", !!pressed);
					t.getElement(t.container).focus();
				}
			});
			layers.appendChild(bigPlay);
			if (t.media.rendererName !== null && (/(youtube|facebook)/i.test(t.media.rendererName) && !(t.media.originalNode.getAttribute("poster") || player.options.poster || typeof t.media.renderer.getPosterUrl === "function" && t.media.renderer.getPosterUrl()) || IS_STOCK_ANDROID || t.media.originalNode.getAttribute("autoplay"))) bigPlay.style.display = "none";
			let hasError = false;
			media.addEventListener("play", () => {
				bigPlay.style.display = "none";
				loading.style.display = "none";
				error.style.display = "none";
				hasError = false;
			});
			media.addEventListener("playing", () => {
				bigPlay.style.display = "none";
				loading.style.display = "none";
				error.style.display = "none";
				hasError = false;
			});
			media.addEventListener("seeking", () => {
				bigPlay.style.display = "none";
				loading.style.display = "";
				hasError = false;
			});
			media.addEventListener("seeked", () => {
				bigPlay.style.display = t.paused && !IS_STOCK_ANDROID ? "" : "none";
				loading.style.display = "none";
				hasError = false;
			});
			media.addEventListener("pause", () => {
				loading.style.display = "none";
				if (!IS_STOCK_ANDROID && !hasError) bigPlay.style.display = "";
				hasError = false;
			});
			media.addEventListener("waiting", () => {
				loading.style.display = "";
				hasError = false;
			});
			media.addEventListener("loadeddata", () => {
				loading.style.display = "";
				if (IS_ANDROID) media.canplayTimeout = setTimeout(() => {
					if (import_document.default.createEvent) {
						const evt = import_document.default.createEvent("HTMLEvents");
						evt.initEvent("canplay", true, true);
						return media.dispatchEvent(evt);
					}
				}, 300);
				hasError = false;
			});
			media.addEventListener("canplay", () => {
				loading.style.display = "none";
				clearTimeout(media.canplayTimeout);
				hasError = false;
			});
			media.addEventListener("error", (e) => {
				t._handleError(e, t.media, t.node);
				loading.style.display = "none";
				bigPlay.style.display = "none";
				hasError = true;
			});
			media.addEventListener("loadedmetadata", () => {
				if (!t.controlsEnabled) t.enableControls();
			});
			media.addEventListener("keydown", (e) => {
				t.onkeydown(player, media, e);
				hasError = false;
			});
		}
		buildkeyboard(player, controls, layers, media) {
			const t = this;
			t.getElement(t.container).addEventListener("keydown", () => {
				t.keyboardAction = true;
			});
			t.globalKeydownCallback = (event) => {
				if (!import_document.default.activeElement) return true;
				const container = import_document.default.activeElement.closest(`.${t.options.classPrefix}container`), target = t.media.closest(`.${t.options.classPrefix}container`);
				t.hasFocus = !!(container && target && container.id === target.id);
				return t.onkeydown(player, media, event);
			};
			t.globalClickCallback = (event) => {
				t.hasFocus = !!event.target.closest(`.${t.options.classPrefix}container`);
			};
			t.globalBind("keydown", t.globalKeydownCallback);
			t.globalBind("click", t.globalClickCallback);
		}
		onkeydown(player, media, e) {
			if (player.hasFocus && player.options.enableKeyboard) for (let i = 0, total = player.options.keyActions.length; i < total; i++) {
				const keyAction = player.options.keyActions[i];
				for (let j = 0, jl = keyAction.keys.length; j < jl; j++) if (e.keyCode === keyAction.keys[j]) {
					keyAction.action(player, media, e.keyCode, e);
					e.preventDefault();
					e.stopPropagation();
					return;
				}
			}
			return true;
		}
		get paused() {
			return this.proxy.paused;
		}
		get muted() {
			return this.proxy.muted;
		}
		set muted(muted) {
			this.setMuted(muted);
		}
		get ended() {
			return this.proxy.ended;
		}
		get readyState() {
			return this.proxy.readyState;
		}
		set currentTime(time) {
			this.setCurrentTime(time);
		}
		get currentTime() {
			return this.getCurrentTime();
		}
		get duration() {
			return this.getDuration();
		}
		set volume(volume) {
			this.setVolume(volume);
		}
		get volume() {
			return this.getVolume();
		}
		set src(src) {
			this.setSrc(src);
		}
		get src() {
			return this.getSrc();
		}
		play() {
			return this.proxy.play();
		}
		pause() {
			return this.proxy.pause();
		}
		load() {
			return this.proxy.load();
		}
		setCurrentTime(time, userInteraction = false) {
			this.seekUserInteraction = userInteraction;
			this.proxy.setCurrentTime(time);
		}
		getCurrentTime() {
			return this.proxy.currentTime;
		}
		getDuration() {
			return this.proxy.duration;
		}
		setVolume(volume) {
			this.proxy.volume = volume;
		}
		getVolume() {
			return this.proxy.getVolume();
		}
		setMuted(value) {
			this.proxy.setMuted(value);
		}
		setSrc(src) {
			if (!this.controlsEnabled) this.enableControls();
			this.proxy.setSrc(src);
		}
		getSrc() {
			return this.proxy.getSrc();
		}
		canPlayType(type) {
			return this.proxy.canPlayType(type);
		}
		remove() {
			const t = this, rendererName = t.media.rendererName, src = t.media.originalNode.src;
			for (const featureIndex in t.options.features) {
				const feature = t.options.features[featureIndex];
				if (t[`clean${feature}`]) try {
					t[`clean${feature}`](t, t.getElement(t.layers), t.getElement(t.controls), t.media);
				} catch (e) {
					console.error(`error cleaning ${feature}`, e);
				}
			}
			let nativeWidth = t.node.getAttribute("width"), nativeHeight = t.node.getAttribute("height");
			if (nativeWidth) {
				if (nativeWidth.indexOf("%") === -1) nativeWidth = `${nativeWidth}px`;
			} else nativeWidth = "auto";
			if (nativeHeight) {
				if (nativeHeight.indexOf("%") === -1) nativeHeight = `${nativeHeight}px`;
			} else nativeHeight = "auto";
			t.node.style.width = nativeWidth;
			t.node.style.height = nativeHeight;
			t.setPlayerSize(0, 0);
			if (!t.isDynamic) {
				t.node.setAttribute("controls", true);
				t.node.setAttribute("id", t.node.getAttribute("id").replace(`_${rendererName}`, "").replace("_from_mejs", ""));
				const poster = t.getElement(t.container).querySelector(`.${t.options.classPrefix}poster>img`);
				if (poster) t.node.setAttribute("poster", poster.src);
				delete t.node.autoplay;
				t.node.setAttribute("src", "");
				if (t.media.canPlayType(getTypeFromFile(src)) !== "") t.node.setAttribute("src", src);
				if (rendererName && rendererName.indexOf("iframe") > -1) import_document.default.getElementById(`${t.media.id}-iframe-overlay`).remove();
				const node = t.node.cloneNode();
				node.style.display = "";
				t.getElement(t.container).parentNode.insertBefore(node, t.getElement(t.container));
				t.node.remove();
				if (t.mediaFiles) for (let i = 0, total = t.mediaFiles.length; i < total; i++) {
					const source = import_document.default.createElement("source");
					source.setAttribute("src", t.mediaFiles[i].src);
					source.setAttribute("type", t.mediaFiles[i].type);
					node.appendChild(source);
				}
				if (t.trackFiles) for (let i = 0, total = t.trackFiles.length; i < total; i++) {
					const track = t.trackFiles[i];
					const newTrack = import_document.default.createElement("track");
					newTrack.kind = track.kind;
					newTrack.label = track.label;
					newTrack.srclang = track.srclang;
					newTrack.src = track.src;
					node.appendChild(newTrack);
					newTrack.addEventListener("load", function() {
						this.mode = "showing";
						node.textTracks[i].mode = "showing";
					});
				}
				delete t.node;
				delete t.mediaFiles;
				delete t.trackFiles;
			} else t.getElement(t.container).parentNode.insertBefore(t.node, t.getElement(t.container));
			if (t.media.renderer && typeof t.media.renderer.destroy === "function") t.media.renderer.destroy();
			if (typeof t.getElement(t.container) === "object") {
				const offscreen = t.getElement(t.container).parentNode.querySelector(`.${t.options.classPrefix}offscreen`);
				if (offscreen) offscreen.remove();
				t.getElement(t.container).remove();
			}
			t.globalUnbind("resize", t.globalResizeCallback);
			t.globalUnbind("keydown", t.globalKeydownCallback);
			t.globalUnbind("click", t.globalClickCallback);
			delete t.media.player;
		}
	};
	import_window.default.MediaElementPlayer = MediaElementPlayer;
	mejs$1.MediaElementPlayer = MediaElementPlayer;
	// src/js/player/library.js
	if (typeof jQuery !== "undefined") mejs$1.$ = jQuery;
	else if (typeof Zepto !== "undefined") mejs$1.$ = Zepto;
	else if (typeof ender !== "undefined") mejs$1.$ = ender;
	(($) => {
		if (typeof $ !== "undefined") {
			$.fn.mediaelementplayer = function(options) {
				if (options === false) this.each(function() {
					const player = $(this).data("mediaelementplayer");
					if (player) player.remove();
					$(this).removeData("mediaelementplayer");
				});
				else this.each(function() {
					$(this).data("mediaelementplayer", new MediaElementPlayer(this, options));
				});
				return this;
			};
			$(document).ready(() => {
				$(`.${mejs$1.MepDefaults.classPrefix}player`).mediaelementplayer();
			});
		}
	})(mejs$1.$);
	// src/js/features/fullscreen.js
	/**
	* Fullscreen button
	*
	* This feature creates a button to toggle fullscreen on video; it considers a letiety of possibilities when dealing with it
	* since it is not consistent across browsers.
	*/
	Object.assign(config, {
		/**
		* @type {Boolean}
		*/
		usePluginFullScreen: true,
		/**
		* @type {?String}
		*/
		fullscreenText: null,
		/**
		* @type {Boolean}
		*/
		useFakeFullscreen: false
	});
	Object.assign(MediaElementPlayer.prototype, {
		/**
		* @type {Boolean}
		*/
		isFullScreen: false,
		/**
		* @type {Boolean}
		*/
		isNativeFullScreen: false,
		/**
		* @type {Boolean}
		*/
		isPluginClickThroughCreated: false,
		/**
		* Possible modes
		* (1) 'native-native'  HTML5 video  + browser fullscreen (IE10+, etc.)
		* (2) 'plugin-native'  plugin video + browser fullscreen (fails in some versions of Firefox)
		* (3) 'fullwindow'     Full window (retains all UI)
		*
		* @type {String}
		*/
		fullscreenMode: "",
		/**
		*
		*/
		containerSizeTimeout: null,
		/**
		* Feature constructor.
		*
		* Always has to be prefixed with `build` and the name that will be used in MepDefaults.features list
		* @param {MediaElementPlayer} player
		*/
		buildfullscreen(player) {
			if (!player.isVideo) return;
			player.detectFullscreenMode();
			const t = this, fullscreenTitle = isString(t.options.fullscreenText) ? t.options.fullscreenText : i18n.t("mejs.fullscreen"), fullscreenBtn = import_document.default.createElement("div");
			fullscreenBtn.className = `${t.options.classPrefix}button ${t.options.classPrefix}fullscreen-button`;
			fullscreenBtn.innerHTML = generateControlButton(t.id, fullscreenTitle, fullscreenTitle, `${t.media.options.iconSprite}`, ["icon-fullscreen", "icon-unfullscreen"], `${t.options.classPrefix}`);
			t.addControlElement(fullscreenBtn, "fullscreen");
			fullscreenBtn.addEventListener("click", () => {
				if (player.isFullScreen) player.exitFullScreen();
				else player.enterFullScreen();
			});
			player.fullscreenBtn = fullscreenBtn;
			t.options.keyActions.push({
				keys: [70],
				action: (player, media, key, event) => {
					if (!event.ctrlKey) {
						if (typeof player.enterFullScreen !== "undefined") {
							if (player.isFullScreen) player.exitFullScreen();
							else player.enterFullScreen();
						}
					}
				}
			});
			t.exitFullscreenCallback = (e) => {
				const key = e.which || e.keyCode || 0;
				if (t.options.enableKeyboard && key === 27 && t.isFullScreen) player.exitFullScreen();
			};
			t.globalBind("keydown", t.exitFullscreenCallback);
			t.normalHeight = 0;
			t.normalWidth = 0;
			if (HAS_TRUE_NATIVE_FULLSCREEN) {
				/**
				* Detect any changes on fullscreen
				*
				* Chrome doesn't always fire this in an `<iframe>`
				* @private
				*/
				const fullscreenChanged = () => {
					if (player.isFullScreen) {
						if (isFullScreen()) {
							player.isNativeFullScreen = true;
							player.setControlsSize();
						} else {
							player.isNativeFullScreen = false;
							player.exitFullScreen();
						}
					}
				};
				player.globalBind(FULLSCREEN_EVENT_NAME, fullscreenChanged);
			}
		},
		cleanfullscreen(player) {
			player.exitFullScreen();
			player.globalUnbind("keydown", player.exitFullscreenCallback);
		},
		/**
		* Detect the type of fullscreen based on browser's capabilities
		*
		* @return {String}
		*/
		detectFullscreenMode() {
			const t = this, isNative = t.media.rendererName !== null && /(native|html5)/i.test(t.media.rendererName);
			let mode = "";
			if (HAS_TRUE_NATIVE_FULLSCREEN && isNative) mode = "native-native";
			else if (HAS_TRUE_NATIVE_FULLSCREEN && !isNative) mode = "plugin-native";
			else if (t.usePluginFullScreen && true) mode = "plugin-click";
			t.fullscreenMode = mode;
			return mode;
		},
		/**
		*
		*/
		enterFullScreen() {
			const t = this, isNative = t.media.rendererName !== null && /(html5|native)/i.test(t.media.rendererName), containerStyles = getComputedStyle(t.getElement(t.container));
			if (!t.isVideo) return;
			if (t.options.useFakeFullscreen === false && (IS_IOS || IS_SAFARI) && HAS_IOS_FULLSCREEN && typeof t.node.webkitEnterFullscreen === "function" && t.node.canPlayType(getTypeFromFile(t.media.getSrc()))) {
				t.node.webkitEnterFullscreen();
				return;
			}
			addClass(import_document.default.documentElement, `${t.options.classPrefix}fullscreen`);
			addClass(t.getElement(t.container), `${t.options.classPrefix}container-fullscreen`);
			t.normalHeight = parseFloat(containerStyles.height);
			t.normalWidth = parseFloat(containerStyles.width);
			if (t.fullscreenMode === "native-native" || t.fullscreenMode === "plugin-native") requestFullScreen(t.getElement(t.container));
			t.getElement(t.container).style.width = "100%";
			t.getElement(t.container).style.height = "100%";
			if (isNative) {} else {
				const elements = t.getElement(t.container).querySelectorAll("embed, object, video"), total = elements.length;
				for (let i = 0; i < total; i++) {
					elements[i].style.width = "100%";
					elements[i].style.height = "100%";
				}
			}
			if (t.options.setDimensions && typeof t.media.setSize === "function" && !isNative) t.media.setSize(screen.width, screen.height);
			const layers = t.getElement(t.layers).children, total = layers.length;
			for (let i = 0; i < total; i++) {
				layers[i].style.width = "100%";
				layers[i].style.height = "100%";
			}
			if (t.fullscreenBtn) {
				removeClass(t.fullscreenBtn, `${t.options.classPrefix}fullscreen`);
				addClass(t.fullscreenBtn, `${t.options.classPrefix}unfullscreen`);
			}
			t.isFullScreen = true;
			t.setControlsSize();
			if (!isNative) requestAnimationFrame(() => {
				t.setPlayerSize(screen.width, screen.height);
			});
			const zoomFactor = Math.min(screen.width / t.width, screen.height / t.height), captionText = t.getElement(t.container).querySelector(`.${t.options.classPrefix}captions-text`);
			if (captionText) {
				captionText.style.fontSize = `${zoomFactor * 100}%`;
				captionText.style.lineHeight = "normal";
				t.getElement(t.container).querySelector(`.${t.options.classPrefix}captions-position`).style.bottom = `${(screen.height - t.normalHeight) / 2 - t.getElement(t.controls).offsetHeight / 2 + zoomFactor + 15}px`;
			}
			const event = createEvent("enteredfullscreen", t.getElement(t.container));
			t.getElement(t.container).dispatchEvent(event);
		},
		/**
		*
		*/
		exitFullScreen() {
			const t = this, isNative = t.media.rendererName !== null && /(native|html5)/i.test(t.media.rendererName);
			if (!t.isVideo) return;
			clearTimeout(t.containerSizeTimeout);
			if (HAS_TRUE_NATIVE_FULLSCREEN && t.isFullScreen) cancelFullScreen();
			removeClass(import_document.default.documentElement, `${t.options.classPrefix}fullscreen`);
			removeClass(t.getElement(t.container), `${t.options.classPrefix}container-fullscreen`);
			if (t.options.setDimensions) {
				if (t.options.useMaxWidthForContainer) {
					t.getElement(t.container).style.maxWidth = `${t.normalWidth}px`;
					t.getElement(t.container).style.width = "";
				} else t.getElement(t.container).style.width = `${t.normalWidth}px`;
				t.getElement(t.container).style.height = `${t.normalHeight}px`;
				if (isNative) {
					t.node.style.width = `${t.normalWidth}px`;
					t.node.style.height = `${t.normalHeight}px`;
				} else {
					const elements = t.getElement(t.container).querySelectorAll("embed, object, video"), total = elements.length;
					for (let i = 0; i < total; i++) {
						elements[i].style.width = `${t.normalWidth}px`;
						elements[i].style.height = `${t.normalHeight}px`;
					}
				}
				if (typeof t.media.setSize === "function") t.media.setSize(t.normalWidth, t.normalHeight);
				const layers = t.getElement(t.layers).children, total = layers.length;
				for (let i = 0; i < total; i++) {
					layers[i].style.width = `${t.normalWidth}px`;
					layers[i].style.height = `${t.normalHeight}px`;
				}
			}
			if (t.fullscreenBtn) {
				removeClass(t.fullscreenBtn, `${t.options.classPrefix}unfullscreen`);
				addClass(t.fullscreenBtn, `${t.options.classPrefix}fullscreen`);
			}
			t.setControlsSize();
			t.isFullScreen = false;
			t.setPlayerSize(t.normalWidth, t.normalHeight);
			const captionText = t.getElement(t.container).querySelector(`.${t.options.classPrefix}captions-text`);
			if (captionText) {
				captionText.style.fontSize = "";
				captionText.style.lineHeight = "";
				t.getElement(t.container).querySelector(`.${t.options.classPrefix}captions-position`).style.bottom = "";
			}
			const event = createEvent("exitedfullscreen", t.getElement(t.container));
			t.getElement(t.container).dispatchEvent(event);
		}
	});
	// src/js/features/playpause.js
	/**
	* Play/Pause button
	*
	* This feature enables the displaying of a Play button in the control bar, and also contains logic to toggle its state
	* between paused and playing.
	*/
	Object.assign(config, {
		/**
		* @type {?String}
		*/
		playText: null,
		/**
		* @type {?String}
		*/
		pauseText: null
	});
	Object.assign(MediaElementPlayer.prototype, { 
	/**
	* Feature constructor.
	*
	* Always has to be prefixed with `build` and the name that will be used in MepDefaults.features list
	* @param {MediaElementPlayer} player
	* @param {HTMLElement} controls
	* @param {HTMLElement} layers
	* @param {HTMLElement} media
	* @public
	*/
buildplaypause(player, controls, layers, media) {
		const t = this, op = t.options, playTitle = isString(op.playText) ? op.playText : i18n.t("mejs.play"), pauseTitle = isString(op.pauseText) ? op.pauseText : i18n.t("mejs.pause"), play = import_document.default.createElement("div");
		play.className = `${t.options.classPrefix}button ${t.options.classPrefix}playpause-button ${t.options.classPrefix}play`;
		play.innerHTML = generateControlButton(t.id, pauseTitle, playTitle, `${t.media.options.iconSprite}`, [
			"icon-play",
			"icon-pause",
			"icon-replay"
		], `${t.options.classPrefix}`);
		play.addEventListener("click", () => {
			if (t.paused) t.play();
			else t.pause();
		});
		const playBtn = play.querySelector("button");
		t.addControlElement(play, "playpause");
		/**
		* @private
		* @param {String} which - token to determine new state of button
		*/
		function togglePlayPause(which) {
			removeClass(play, `${t.options.classPrefix}play`);
			removeClass(play, `${t.options.classPrefix}replay`);
			removeClass(play, `${t.options.classPrefix}pause`);
			if ("play" === which) {
				addClass(play, `${t.options.classPrefix}pause`);
				playBtn.setAttribute("title", pauseTitle);
				playBtn.setAttribute("aria-label", pauseTitle);
			} else if ("pse" === which) {
				addClass(play, `${t.options.classPrefix}play`);
				playBtn.setAttribute("title", playTitle);
				playBtn.setAttribute("aria-label", playTitle);
			} else {
				addClass(play, `${t.options.classPrefix}replay`);
				playBtn.setAttribute("title", playTitle);
				playBtn.setAttribute("aria-label", playTitle);
			}
		}
		togglePlayPause("pse");
		media.addEventListener("loadedmetadata", () => {
			togglePlayPause("pse");
		});
		media.addEventListener("play", () => {
			togglePlayPause("play");
		});
		media.addEventListener("playing", () => {
			togglePlayPause("play");
		});
		media.addEventListener("pause", () => {
			togglePlayPause("pse");
		});
		media.addEventListener("ended", () => {
			if (!player.options.loop) setTimeout(() => {
				togglePlayPause("replay");
			}, 0);
		});
	} });
	// src/js/features/progress.js
	/**
	* Progress/loaded bar
	*
	* This feature creates a progress bar with a slider in the control bar, and updates it based on native events.
	*/
	Object.assign(config, {
		/**
		* Enable tooltip that shows time in progress bar
		* @type {Boolean}
		*/
		enableProgressTooltip: true,
		/**
		* Enable smooth behavior when hovering progress bar
		* @type {Boolean}
		*/
		useSmoothHover: true,
		/**
		* When hover is past current playback, move the start point after current playback point
		* @type {Boolean}
		*/
		useFancyHover: true,
		/**
		* If set to `true`, the `Live Broadcast` message will be displayed no matter if `duration` is a valid number
		*/
		forceLive: false
	});
	Object.assign(MediaElementPlayer.prototype, {
		/**
		* Feature constructor.
		*
		* Always has to be prefixed with `build` and the name that will be used in MepDefaults.features list
		* @param {MediaElementPlayer} player
		* @param {HTMLElement} controls
		* @param {HTMLElement} layers
		* @param {HTMLElement} media
		*/
		buildprogress(player, controls, layers, media) {
			let lastKeyPressTime = 0, mouseIsDown = false, startedPaused = false;
			const t = this, autoRewindInitial = player.options.autoRewind, tooltip = player.options.enableProgressTooltip ? `<span class="${t.options.classPrefix}time-float"><span class="${t.options.classPrefix}time-float-current">00:00</span><span class="${t.options.classPrefix}time-float-corner"></span></span>` : "", rail = import_document.default.createElement("div");
			rail.className = `${t.options.classPrefix}time-rail`;
			rail.innerHTML = `<span class="${t.options.classPrefix}time-total ${t.options.classPrefix}time-slider"><span class="${t.options.classPrefix}time-buffering"></span><span class="${t.options.classPrefix}time-loaded"></span><span class="${t.options.classPrefix}time-current"></span><span class="${t.options.classPrefix}time-hovered no-hover"></span><span class="${t.options.classPrefix}time-handle"><span class="${t.options.classPrefix}time-handle-content"></span></span>${tooltip}</span>`;
			t.addControlElement(rail, "progress");
			t.options.keyActions.push({
				keys: [37, 227],
				action: (player) => {
					if (!isNaN(player.duration) && player.duration > 0) {
						if (player.isVideo) {
							player.showControls();
							player.startControlsTimer();
						}
						var timeSlider = player.getElement(player.container).querySelector(`.${t.options.classPrefix}time-total`);
						if (timeSlider) timeSlider.focus();
						const newTime = Math.max(player.currentTime - player.options.defaultSeekBackwardInterval(player), 0);
						if (!player.paused) player.pause();
						setTimeout(function() {
							player.setCurrentTime(newTime, true);
						}, 0);
						setTimeout(function() {
							player.play();
						}, 0);
					}
				}
			}, {
				keys: [39, 228],
				action: (player) => {
					if (!isNaN(player.duration) && player.duration > 0) {
						if (player.isVideo) {
							player.showControls();
							player.startControlsTimer();
						}
						var timeSlider = player.getElement(player.container).querySelector(`.${t.options.classPrefix}time-total`);
						if (timeSlider) timeSlider.focus();
						const newTime = Math.min(player.currentTime + player.options.defaultSeekForwardInterval(player), player.duration);
						if (!player.paused) player.pause();
						setTimeout(function() {
							player.setCurrentTime(newTime, true);
						}, 0);
						setTimeout(function() {
							player.play();
						}, 0);
					}
				}
			});
			t.rail = controls.querySelector(`.${t.options.classPrefix}time-rail`);
			t.total = controls.querySelector(`.${t.options.classPrefix}time-total`);
			t.loaded = controls.querySelector(`.${t.options.classPrefix}time-loaded`);
			t.current = controls.querySelector(`.${t.options.classPrefix}time-current`);
			t.handle = controls.querySelector(`.${t.options.classPrefix}time-handle`);
			t.timefloat = controls.querySelector(`.${t.options.classPrefix}time-float`);
			t.timefloatcurrent = controls.querySelector(`.${t.options.classPrefix}time-float-current`);
			t.slider = controls.querySelector(`.${t.options.classPrefix}time-slider`);
			t.hovered = controls.querySelector(`.${t.options.classPrefix}time-hovered`);
			t.buffer = controls.querySelector(`.${t.options.classPrefix}time-buffering`);
			t.newTime = 0;
			t.forcedHandlePause = false;
			t.setTransformStyle = (element, value) => {
				element.style.transform = value;
				element.style.webkitTransform = value;
				element.style.MozTransform = value;
				element.style.msTransform = value;
				element.style.OTransform = value;
			};
			t.buffer.style.display = "none";
			/**
			*
			* @private
			* @param {Event} e
			*/
			let handleMouseMove = (e) => {
				const totalStyles = getComputedStyle(t.total), offsetStyles = offset(t.total), width = t.total.offsetWidth, transform = (() => {
					if (totalStyles.webkitTransform !== void 0) return "webkitTransform";
					else if (totalStyles.mozTransform !== void 0) return "mozTransform ";
					else if (totalStyles.oTransform !== void 0) return "oTransform";
					else if (totalStyles.msTransform !== void 0) return "msTransform";
					else return "transform";
				})(), cssMatrix = (() => {
					if ("WebKitCSSMatrix" in window) return "WebKitCSSMatrix";
					else if ("MSCSSMatrix" in window) return "MSCSSMatrix";
					else if ("CSSMatrix" in window) return "CSSMatrix";
				})();
				let percentage = 0, leftPos = 0, pos = 0, x;
				if (e.originalEvent && e.originalEvent.changedTouches) x = e.originalEvent.changedTouches[0].pageX;
				else if (e.changedTouches) x = e.changedTouches[0].pageX;
				else x = e.pageX;
				if (t.getDuration()) {
					if (x < offsetStyles.left) x = offsetStyles.left;
					else if (x > width + offsetStyles.left) x = width + offsetStyles.left;
					pos = x - offsetStyles.left;
					percentage = pos / width;
					t.newTime = percentage * t.getDuration();
					if (mouseIsDown && t.getCurrentTime() !== null && t.newTime.toFixed(4) !== t.getCurrentTime().toFixed(4)) {
						t.setCurrentRailHandle(t.newTime);
						t.updateCurrent(t.newTime);
					}
					if (!isTouchDevice()) {
						if (pos < 0) pos = 0;
						if (t.options.useSmoothHover && cssMatrix !== null && typeof window[cssMatrix] !== "undefined") {
							const handleLocation = new window[cssMatrix](getComputedStyle(t.handle)[transform]).m41, hoverScaleX = pos / parseFloat(getComputedStyle(t.total).width) - handleLocation / parseFloat(getComputedStyle(t.total).width);
							t.hovered.style.left = `${handleLocation}px`;
							t.setTransformStyle(t.hovered, `scaleX(${hoverScaleX})`);
							t.hovered.setAttribute("pos", pos);
							if (hoverScaleX >= 0) removeClass(t.hovered, "negative");
							else addClass(t.hovered, "negative");
						}
						if (t.timefloat) {
							const half = t.timefloat.offsetWidth / 2, offsetContainer = mejs.Utils.offset(t.getElement(t.container)), tooltipStyles = getComputedStyle(t.timefloat);
							if (x - offsetContainer.left < t.timefloat.offsetWidth) leftPos = half;
							else if (x - offsetContainer.left >= t.getElement(t.container).offsetWidth - half) leftPos = t.total.offsetWidth - half;
							else leftPos = pos;
							if (hasClass(t.getElement(t.container), `${t.options.classPrefix}long-video`)) leftPos += parseFloat(tooltipStyles.marginLeft) / 2 + t.timefloat.offsetWidth / 2;
							t.timefloat.style.left = `${leftPos}px`;
							t.timefloatcurrent.innerHTML = secondsToTimeCode(t.newTime, player.options.alwaysShowHours, player.options.showTimecodeFrameCount, player.options.framesPerSecond, player.options.secondsDecimalLength, player.options.timeFormat);
							t.timefloat.style.display = "block";
						}
					}
				} else if (!isTouchDevice() && t.timefloat) {
					leftPos = t.timefloat.offsetWidth + width >= t.getElement(t.container).offsetWidth ? t.timefloat.offsetWidth / 2 : 0;
					t.timefloat.style.left = leftPos + "px";
					t.timefloat.style.left = `${leftPos}px`;
					t.timefloat.style.display = "block";
				}
			}, updateSlider = () => {
				const seconds = t.getCurrentTime(), timeSliderText = i18n.t("mejs.time-slider"), time = secondsToTimeCode(seconds, player.options.alwaysShowHours, player.options.showTimecodeFrameCount, player.options.framesPerSecond, player.options.secondsDecimalLength, player.options.timeFormat), duration = t.getDuration();
				t.slider.setAttribute("role", "slider");
				t.slider.tabIndex = 0;
				if (media.paused) {
					t.slider.setAttribute("aria-label", timeSliderText);
					t.slider.setAttribute("aria-valuemin", 0);
					t.slider.setAttribute("aria-valuemax", isNaN(duration) ? 0 : duration);
					t.slider.setAttribute("aria-valuenow", seconds);
					t.slider.setAttribute("aria-valuetext", time);
				} else {
					t.slider.removeAttribute("aria-label");
					t.slider.removeAttribute("aria-valuemin");
					t.slider.removeAttribute("aria-valuemax");
					t.slider.removeAttribute("aria-valuenow");
					t.slider.removeAttribute("aria-valuetext");
				}
			}, restartPlayer = () => {
				if (/* @__PURE__ */ new Date() - lastKeyPressTime >= 1e3) t.play();
			}, handleMouseup = () => {
				if (mouseIsDown && t.getCurrentTime() !== null && t.newTime.toFixed(4) !== t.getCurrentTime().toFixed(4)) {
					t.setCurrentTime(t.newTime, true);
					t.setCurrentRailHandle(t.newTime);
					t.updateCurrent(t.newTime);
				}
				if (t.forcedHandlePause) {
					t.slider.focus();
					t.play();
				}
				t.forcedHandlePause = false;
			};
			t.slider.addEventListener("focus", () => {
				player.options.autoRewind = false;
			});
			t.slider.addEventListener("blur", () => {
				player.options.autoRewind = autoRewindInitial;
			});
			t.slider.addEventListener("keydown", (e) => {
				if (/* @__PURE__ */ new Date() - lastKeyPressTime >= 1e3) startedPaused = t.paused;
				if (t.options.enableKeyboard && t.options.keyActions.length) {
					const keyCode = e.which || e.keyCode || 0, duration = t.getDuration(), seekForward = player.options.defaultSeekForwardInterval(media), seekBackward = player.options.defaultSeekBackwardInterval(media);
					let seekTime = t.getCurrentTime();
					const volume = t.getElement(t.container).querySelector(`.${t.options.classPrefix}volume-slider`);
					if (keyCode === 38 || keyCode === 40) {
						if (volume) volume.style.display = "block";
						if (t.isVideo) {
							t.showControls();
							t.startControlsTimer();
						}
						const newVolume = keyCode === 38 ? Math.min(t.volume + .1, 1) : Math.max(t.volume - .1, 0), mutePlayer = newVolume <= 0;
						t.setVolume(newVolume);
						t.setMuted(mutePlayer);
						return;
					} else if (volume) volume.style.display = "none";
					switch (keyCode) {
						case 37:
							if (t.getDuration() !== 1e400) seekTime -= seekBackward;
							break;
						case 39:
							if (t.getDuration() !== 1e400) seekTime += seekForward;
							break;
						case 36:
							seekTime = 0;
							break;
						case 35:
							seekTime = duration;
							break;
						case 13:
							if (t.paused) t.play();
							else t.pause();
							return;
						default: return;
					}
					seekTime = seekTime < 0 || isNaN(seekTime) ? 0 : seekTime >= duration ? duration : Math.floor(seekTime);
					lastKeyPressTime = /* @__PURE__ */ new Date();
					if (!startedPaused) player.pause();
					setTimeout(function() {
						t.setCurrentTime(seekTime, true);
					}, 0);
					if (seekTime < t.getDuration() && !startedPaused) setTimeout(restartPlayer, 1100);
					player.showControls();
					e.preventDefault();
					e.stopPropagation();
				}
			});
			const events = ["mousedown", "touchstart"];
			t.slider.addEventListener("dragstart", () => false);
			t.slider.addEventListener("touchmove", (e) => {
				e.preventDefault();
			});
			for (let i = 0, total = events.length; i < total; i++) t.slider.addEventListener(events[i], (e) => {
				t.forcedHandlePause = false;
				if (t.getDuration() !== 1e400) {
					if (e.which === 1 || e.which === 0) {
						if (!t.paused) {
							t.pause();
							t.forcedHandlePause = true;
						}
						mouseIsDown = true;
						handleMouseMove(e);
						const endEvents = ["mouseup", "touchend"];
						for (let j = 0, totalEvents = endEvents.length; j < totalEvents; j++) t.getElement(t.container).addEventListener(endEvents[j], (event) => {
							const target = event.target;
							if (target === t.slider || target.closest(`.${t.options.classPrefix}time-slider`)) handleMouseMove(event);
						});
						t.globalBind("mouseup.dur touchend.dur", () => {
							handleMouseup();
							mouseIsDown = false;
							if (t.timefloat) t.timefloat.style.display = "none";
						});
					}
				}
			}, SUPPORT_PASSIVE_EVENT && events[i] === "touchstart" ? { passive: true } : false);
			t.slider.addEventListener("mouseenter", (e) => {
				if (e.target === t.slider && t.getDuration() !== 1e400) {
					t.getElement(t.container).addEventListener("mousemove", (event) => {
						const target = event.target;
						if (target === t.slider || target.closest(`.${t.options.classPrefix}time-slider`)) handleMouseMove(event);
					});
					if (t.timefloat && !isTouchDevice()) t.timefloat.style.display = "block";
					if (t.hovered && !IS_IOS && !IS_ANDROID && t.options.useSmoothHover) removeClass(t.hovered, "no-hover");
				}
			});
			t.slider.addEventListener("mouseleave", () => {
				if (t.getDuration() !== 1e400) {
					if (!mouseIsDown) {
						if (t.timefloat) t.timefloat.style.display = "none";
						if (t.hovered && t.options.useSmoothHover) addClass(t.hovered, "no-hover");
					}
				}
			});
			t.broadcastCallback = (e) => {
				const broadcast = controls.querySelector(`.${t.options.classPrefix}broadcast`);
				if (!t.options.forceLive && t.getDuration() !== 1e400) {
					if (broadcast) {
						t.slider.style.display = "";
						broadcast.remove();
					}
					player.setProgressRail(e);
					if (!t.forcedHandlePause) player.setCurrentRail(e);
					updateSlider();
				} else if (!broadcast && t.options.forceLive) {
					const label = import_document.default.createElement("span");
					label.className = `${t.options.classPrefix}broadcast`;
					label.innerText = i18n.t("mejs.live-broadcast");
					t.slider.style.display = "none";
					t.rail.appendChild(label);
				}
			};
			media.addEventListener("progress", t.broadcastCallback);
			media.addEventListener("timeupdate", t.broadcastCallback);
			media.addEventListener("play", () => {
				t.buffer.style.display = "none";
			});
			media.addEventListener("playing", () => {
				t.buffer.style.display = "none";
			});
			media.addEventListener("seeking", () => {
				t.buffer.style.display = "";
			});
			media.addEventListener("seeked", () => {
				t.buffer.style.display = "none";
			});
			media.addEventListener("pause", () => {
				t.buffer.style.display = "none";
			});
			media.addEventListener("waiting", () => {
				t.buffer.style.display = "";
			});
			media.addEventListener("loadeddata", () => {
				t.buffer.style.display = "";
			});
			media.addEventListener("canplay", () => {
				t.buffer.style.display = "none";
			});
			media.addEventListener("error", () => {
				t.buffer.style.display = "none";
			});
			t.getElement(t.container).addEventListener("controlsresize", (e) => {
				if (t.getDuration() !== 1e400) {
					player.setProgressRail(e);
					if (!t.forcedHandlePause) player.setCurrentRail(e);
				}
			});
		},
		cleanprogress(player, controls, layers, media) {
			media.removeEventListener("progress", player.broadcastCallback);
			media.removeEventListener("timeupdate", player.broadcastCallback);
			if (player.rail) player.rail.remove();
		},
		/**
		* Calculate the progress on the media and update progress bar's width
		*
		* @param {Event} e
		*/
		setProgressRail(e) {
			const t = this, target = e !== void 0 ? e.detail.target || e.target : t.media;
			let percent = null;
			if (target && target.buffered && target.buffered.length > 0 && target.buffered.end && t.getDuration()) percent = target.buffered.end(target.buffered.length - 1) / t.getDuration();
			else if (target && target.bytesTotal !== void 0 && target.bytesTotal > 0 && target.bufferedBytes !== void 0) percent = target.bufferedBytes / target.bytesTotal;
			else if (e && e.lengthComputable && e.total !== 0) percent = e.loaded / e.total;
			if (percent !== null) {
				percent = Math.min(1, Math.max(0, percent));
				if (t.loaded) t.setTransformStyle(t.loaded, `scaleX(${percent})`);
			}
		},
		/**
		* Update the slider's width depending on the time assigned
		*
		* @param {Number} fakeTime
		*/
		setCurrentRailHandle(fakeTime) {
			const t = this;
			t.setCurrentRailMain(t, fakeTime);
		},
		/**
		* Update the slider's width depending on the current time
		*
		*/
		setCurrentRail() {
			const t = this;
			t.setCurrentRailMain(t);
		},
		/**
		* Method that handles the calculation of the width of the rail.
		*
		* @param {MediaElementPlayer} t
		* @param {?Number} fakeTime
		*/
		setCurrentRailMain(t, fakeTime) {
			if (t.getCurrentTime() !== void 0 && t.getDuration()) {
				const nTime = typeof fakeTime === "undefined" ? t.getCurrentTime() : fakeTime;
				if (t.total && t.handle) {
					const tW = parseFloat(getComputedStyle(t.total).width);
					let newWidth = Math.round(tW * nTime / t.getDuration()), handlePos = newWidth - Math.round(t.handle.offsetWidth / 2);
					handlePos = handlePos < 0 ? 0 : handlePos;
					t.setTransformStyle(t.current, `scaleX(${newWidth / tW})`);
					t.setTransformStyle(t.handle, `translateX(${handlePos}px)`);
					if (t.options.useFancyHover && t.options.useSmoothHover && !hasClass(t.hovered, "no-hover")) {
						let pos = parseInt(t.hovered.getAttribute("pos"), 10);
						pos = isNaN(pos) ? 0 : pos;
						const hoverScaleX = pos / tW - handlePos / tW;
						t.hovered.style.left = `${handlePos}px`;
						t.setTransformStyle(t.hovered, `scaleX(${hoverScaleX})`);
						if (hoverScaleX >= 0) removeClass(t.hovered, "negative");
						else addClass(t.hovered, "negative");
					}
				}
			}
		}
	});
	// src/js/features/time.js
	/**
	* Current/duration times
	*
	* This feature creates/updates the duration and progress times in the control bar, based on native events.
	*/
	Object.assign(config, {
		/**
		* The initial duration
		* @type {Number}
		*/
		duration: 0,
		/**
		* @type {String}
		*/
		timeAndDurationSeparator: "<span> | </span>"
	});
	Object.assign(MediaElementPlayer.prototype, {
		/**
		* Current time constructor.
		*
		* Always has to be prefixed with `build` and the name that will be used in MepDefaults.features list
		* @param {MediaElementPlayer} player
		* @param {HTMLElement} controls
		* @param {HTMLElement} layers
		* @param {HTMLElement} media
		*/
		buildcurrent(player, controls, layers, media) {
			const t = this, time = import_document.default.createElement("div");
			time.className = `${t.options.classPrefix}time`;
			time.setAttribute("role", "timer");
			time.setAttribute("aria-live", "off");
			time.innerHTML = `<span class="mejs__offscreen">${i18n.t("mejs.current")}</span><span class="${t.options.classPrefix}currenttime">${secondsToTimeCode(0, player.options.alwaysShowHours, player.options.showTimecodeFrameCount, player.options.framesPerSecond, player.options.secondsDecimalLength, player.options.timeFormat)}</span>`;
			t.addControlElement(time, "current");
			player.updateCurrent();
			t.updateTimeCallback = () => {
				if (t.controlsAreVisible) player.updateCurrent();
			};
			media.addEventListener("timeupdate", t.updateTimeCallback);
		},
		cleancurrent(player, controls, layers, media) {
			media.removeEventListener("timeupdate", player.updateTimeCallback);
		},
		/**
		* Duration time constructor.
		*
		* Always has to be prefixed with `build` and the name that will be used in MepDefaults.features list
		* @param {MediaElementPlayer} player
		* @param {HTMLElement} controls
		* @param {HTMLElement} layers
		* @param {HTMLElement} media
		*/
		buildduration(player, controls, layers, media) {
			const t = this;
			if (controls.lastChild.querySelector("." + t.options.classPrefix + "currenttime")) controls.querySelector(`.${t.options.classPrefix}time`).innerHTML += `${t.options.timeAndDurationSeparator}<span class="mejs__offscreen">${i18n.t("mejs.duration")}</span><span class="${t.options.classPrefix}duration">${secondsToTimeCode(t.options.duration, t.options.alwaysShowHours, t.options.showTimecodeFrameCount, t.options.framesPerSecond, t.options.secondsDecimalLength, t.options.timeFormat)}</span>`;
			else {
				if (controls.querySelector(`.${t.options.classPrefix}currenttime`)) addClass(controls.querySelector(`.${t.options.classPrefix}currenttime`).parentNode, `${t.options.classPrefix}currenttime-container`);
				const duration = import_document.default.createElement("div");
				duration.className = `${t.options.classPrefix}time ${t.options.classPrefix}duration-container`;
				duration.innerHTML = `<span class="mejs__offscreen">${i18n.t("mejs.duration")}</span><span class="${t.options.classPrefix}duration">${secondsToTimeCode(t.options.duration, t.options.alwaysShowHours, t.options.showTimecodeFrameCount, t.options.framesPerSecond, t.options.secondsDecimalLength, t.options.timeFormat)}</span>`;
				t.addControlElement(duration, "duration");
			}
			t.updateDurationCallback = () => {
				if (t.controlsAreVisible) player.updateDuration();
			};
			media.addEventListener("timeupdate", t.updateDurationCallback);
		},
		cleanduration(player, controls, layers, media) {
			media.removeEventListener("timeupdate", player.updateDurationCallback);
		},
		/**
		* Update the current time and output it in format 00:00
		*
		*/
		updateCurrent() {
			const t = this;
			let currentTime = t.getCurrentTime();
			if (isNaN(currentTime)) currentTime = 0;
			const timecode = secondsToTimeCode(currentTime, t.options.alwaysShowHours, t.options.showTimecodeFrameCount, t.options.framesPerSecond, t.options.secondsDecimalLength, t.options.timeFormat);
			if (timecode.length > 5) addClass(t.getElement(t.container), `${t.options.classPrefix}long-video`);
			else removeClass(t.getElement(t.container), `${t.options.classPrefix}long-video`);
			if (t.getElement(t.controls).querySelector(`.${t.options.classPrefix}currenttime`)) t.getElement(t.controls).querySelector(`.${t.options.classPrefix}currenttime`).innerText = timecode;
		},
		/**
		* Update the duration time and output it in format 00:00
		*
		*/
		updateDuration() {
			const t = this;
			let duration = t.getDuration();
			if (t.media !== void 0 && (isNaN(duration) || duration === 1e400 || duration < 0)) t.media.duration = t.options.duration = duration = 0;
			if (t.options.duration > 0) duration = t.options.duration;
			const timecode = secondsToTimeCode(duration, t.options.alwaysShowHours, t.options.showTimecodeFrameCount, t.options.framesPerSecond, t.options.secondsDecimalLength, t.options.timeFormat);
			if (timecode.length > 5) addClass(t.getElement(t.container), `${t.options.classPrefix}long-video`);
			else removeClass(t.getElement(t.container), `${t.options.classPrefix}long-video`);
			if (t.getElement(t.controls).querySelector(`.${t.options.classPrefix}duration`) && duration > 0) t.getElement(t.controls).querySelector(`.${t.options.classPrefix}duration`).innerHTML = timecode;
		}
	});
	// src/js/features/tracks.js
	/**
	* Closed Captions (CC) button
	*
	* This feature enables the displaying of a CC button in the control bar, and also contains the methods to start media
	* with a certain language (if available), toggle captions, etc.
	*/
	Object.assign(config, {
		/**
		* Default language to start media using ISO 639-2 Language Code List (en, es, it, etc.)
		* If there are multiple tracks for one language, the last track node loaded is activated
		* @see https://www.loc.gov/standards/iso639-2/php/code_list.php
		* @type {?String}
		*/
		autoplayCaptionLanguage: null,
		/**
		* Default cue line in which to display cues if the cue is set to "auto" (no line entry in VTT). The default of -3 is
		* positioned slightly above the player controls.
		* @type {?(Number|Boolean)}
		*/
		defaultTrackLine: -3,
		/**
		* @type {?String}
		*/
		tracksText: null,
		/**
		* @type {?String}
		*/
		chaptersText: null,
		/**
		* Language to use if multiple chapter tracks are present. If not set, the first available chapter will be used.
		* ISO 639-2 Language Code (en, es, it, etc.)
		* @type {?String}
		*/
		chaptersLanguage: null,
		/**
		* Remove the [cc] button when no track nodes are present
		* @type {Boolean}
		*/
		hideCaptionsButtonWhenEmpty: true,
		/**
		* Change captions to pop-up if true and only one track node is found
		* @type {Boolean}
		*/
		toggleCaptionsButtonWhenOnlyOne: false
	});
	Object.assign(MediaElementPlayer.prototype, {
		/**
		* @type {Boolean}
		*/
		hasChapters: false,
		/**
		* Feature constructor.
		*
		* Always has to be prefixed with `build` and the name that will be used in MepDefaults.features list
		* @param {MediaElementPlayer} player
		* @param {HTMLElement} controls
		*/
		buildtracks(player, controls) {
			this.initTracks(player);
			if (!player.tracks.length && (!player.trackFiles || !(player.trackFiles.length === 0))) return;
			const t = this, tracksTitle = isString(t.options.tracksText) ? t.options.tracksText : i18n.t("mejs.captions-subtitles"), chaptersTitle = isString(t.options.chaptersText) ? t.options.chaptersText : i18n.t("mejs.captions-chapters");
			t.hideAllTracks();
			t.clearTrackHtml(player);
			player.captionsButton = import_document.default.createElement("div");
			player.captionsButton.className = `${t.options.classPrefix}button ${t.options.classPrefix}captions-button`;
			player.captionsButton.innerHTML = generateControlButton(t.id, tracksTitle, tracksTitle, `${t.media.options.iconSprite}`, ["icon-captions"], `${t.options.classPrefix}`) + `<div class="${t.options.classPrefix}captions-selector ${t.options.classPrefix}offscreen"><ul class="${t.options.classPrefix}captions-selector-list"><li class="${t.options.classPrefix}captions-selector-list-item"><input type="radio" class="${t.options.classPrefix}captions-selector-input" name="${player.id}_captions" id="${player.id}_captions_none" value="none" checked disabled><label class="${t.options.classPrefix}captions-selector-label ${t.options.classPrefix}captions-selected" for="${player.id}_captions_none">${i18n.t("mejs.none")}</label></li></ul></div>`;
			t.addControlElement(player.captionsButton, "tracks");
			player.captionsButton.querySelector(`.${t.options.classPrefix}captions-selector-input`).disabled = false;
			player.chaptersButton = import_document.default.createElement("div");
			player.chaptersButton.className = `${t.options.classPrefix}button ${t.options.classPrefix}chapters-button`;
			player.chaptersButton.innerHTML = generateControlButton(t.id, chaptersTitle, chaptersTitle, `${t.media.options.iconSprite}`, ["icon-chapters"], `${t.options.classPrefix}`) + `<div class="${t.options.classPrefix}chapters-selector ${t.options.classPrefix}offscreen"><ul class="${t.options.classPrefix}chapters-selector-list"></ul></div>`;
			const subtitles = t.getSubtitles();
			if (t.getChapters().length > 0 && !controls.querySelector(`.${t.options.classPrefix}chapter-selector`)) player.captionsButton.parentNode.insertBefore(player.chaptersButton, player.captionsButton);
			for (let i = 0; i < subtitles.length; i++) {
				player.addTrackButton(subtitles[i]);
				if (subtitles[i].isLoaded) t.enableTrackButton(subtitles[i]);
			}
			player.trackToLoad = -1;
			player.selectedTrack = null;
			player.isLoadingTrack = false;
			const inEvents = ["mouseenter", "focusin"], outEvents = ["mouseleave", "focusout"];
			if (t.options.toggleCaptionsButtonWhenOnlyOne && subtitles.length === 1) {
				player.captionsButton.classList.add(`${t.options.classPrefix}captions-button-toggle`);
				player.captionsButton.addEventListener("click", () => {
					let trackId = "none";
					if (player.selectedTrack === null) trackId = player.getSubtitles()[0].trackId;
					player.setTrack(trackId);
				});
			} else {
				const labels = player.captionsButton.querySelectorAll(`.${t.options.classPrefix}captions-selector-label`), captions = player.captionsButton.querySelectorAll("input[type=radio]");
				for (let i = 0; i < inEvents.length; i++) player.captionsButton.addEventListener(inEvents[i], function() {
					removeClass(this.querySelector(`.${t.options.classPrefix}captions-selector`), `${t.options.classPrefix}offscreen`);
				});
				for (let i = 0; i < outEvents.length; i++) player.captionsButton.addEventListener(outEvents[i], function() {
					setTimeout(() => {
						addClass(this.querySelector(`.${t.options.classPrefix}captions-selector`), `${t.options.classPrefix}offscreen`);
					}, 0);
				});
				for (let i = 0; i < captions.length; i++) captions[i].addEventListener("click", function(e) {
					if (!e.target.disabled) player.setTrack(this.value);
				});
				for (let i = 0; i < labels.length; i++) labels[i].addEventListener("click", function(e) {
					const radio = siblings(this, (el) => el.tagName === "INPUT")[0], event = createEvent("click", radio);
					radio.dispatchEvent(event);
					e.preventDefault();
				});
				player.captionsButton.addEventListener("keydown", (e) => {
					e.stopPropagation();
				});
			}
			for (let i = 0; i < inEvents.length; i++) player.chaptersButton.addEventListener(inEvents[i], function() {
				if (this.querySelector(`.${t.options.classPrefix}chapters-selector-list`).children.length) removeClass(this.querySelector(`.${t.options.classPrefix}chapters-selector`), `${t.options.classPrefix}offscreen`);
			});
			for (let i = 0; i < outEvents.length; i++) player.chaptersButton.addEventListener(outEvents[i], function() {
				setTimeout(() => {
					addClass(this.querySelector(`.${t.options.classPrefix}chapters-selector`), `${t.options.classPrefix}offscreen`);
				}, 0);
			});
			player.chaptersButton.addEventListener("keydown", (e) => {
				e.stopPropagation();
			});
			t.checkAllCaptionsLoadedOrError();
			t.checkAllChaptersLoadedOrError();
		},
		/**
		* Feature destructor.
		*
		* Always has to be prefixed with `clean` and the name that was used in MepDefaults.features list
		* @param {MediaElementPlayer} player
		*/
		clearTrackHtml(player) {
			if (player) {
				if (player.captionsButton) player.captionsButton.remove();
				if (player.chaptersButton) player.chaptersButton.remove();
			}
		},
		/**
		* Check for track files and setup event handlers and local track data.
		* @param {MediaElementPlayer} player
		*/
		initTracks(player) {
			const t = this, trackFiles = t.trackFiles === null ? t.node.querySelectorAll("track") : t.trackFiles;
			t.tracks = [];
			if (trackFiles) {
				player.trackFiles = trackFiles;
				for (let i = 0; i < trackFiles.length; i++) {
					const track = trackFiles[i], srclang = track.getAttribute("srclang").toLowerCase() || "", trackId = track.getAttribute("id") || `${t.id}_track_${i}_${track.getAttribute("kind")}_${srclang}`;
					track.setAttribute("id", trackId);
					const trackData = {
						trackId,
						srclang,
						src: track.getAttribute("src"),
						kind: track.getAttribute("kind"),
						label: track.getAttribute("label") || "",
						entries: [],
						isDefault: track.hasAttribute("default"),
						isError: false,
						isLoaded: false
					};
					t.tracks.push(trackData);
					if (track.getAttribute("kind") === "captions" || track.getAttribute("kind") === "subtitles") switch (track.readyState) {
						case 2:
							t.handleCaptionsLoaded(track);
							break;
						case 3:
							t.handleCaptionsError(track);
							break;
						default:
							track.addEventListener("load", (event) => {
								t.handleCaptionsLoaded(event.target);
							});
							track.addEventListener("error", (event) => {
								t.handleCaptionsError(event.target);
							});
					}
					else if (track.getAttribute("kind") === "chapters") switch (track.readyState) {
						case 2:
							t.handleChaptersLoaded(track);
							break;
						case 3:
							t.handleChaptersError(track);
							break;
						default:
							track.addEventListener("load", (event) => {
								t.handleChaptersLoaded(event.target);
							});
							track.addEventListener("error", (event) => {
								t.handleChaptersError(event.target);
							});
					}
				}
			}
		},
		/**
		* Load handler for captions and subtitles. Change cue lines if set to auto.
		* @param {Element} target Video track element
		*/
		handleCaptionsLoaded(target) {
			const textTracks = this.node.textTracks, playerTrack = this.getTrackById(target.getAttribute("id"));
			if (Number.isInteger(this.options.defaultTrackLine)) {
				for (let i = 0; i < textTracks.length; i++) if (target.getAttribute("srclang") === textTracks[i].language && target.getAttribute("kind") === textTracks[i].kind) {
					const cues = textTracks[i].cues;
					for (let c = 0; c < cues.length; c++) if (cues[c].line === "auto" || cues[c].line === void 0 || cues[c].line === null) cues[c].line = this.options.defaultTrackLine;
					break;
				}
			}
			playerTrack.isLoaded = true;
			this.enableTrackButton(playerTrack);
			this.checkAllCaptionsLoadedOrError();
		},
		/**
		* Error handler for captions and subtitles. Removs the captions button for erroneous tracks.
		* @param {Element} target Video track element
		*/
		handleCaptionsError(target) {
			const playerTrack = this.getTrackById(target.getAttribute("id"));
			playerTrack.isError = true;
			this.removeTrackButton(playerTrack);
			this.checkAllCaptionsLoadedOrError();
		},
		/**
		* Load handler for chapters tracks.
		* @param {Element} target Video track element
		*/
		handleChaptersLoaded(target) {
			const playerTrack = this.getTrackById(target.getAttribute("id"));
			this.hasChapters = true;
			playerTrack.isLoaded = true;
			this.checkAllChaptersLoadedOrError();
		},
		/**
		* Error handler for chapters tracks.
		* @param {Element} target Video track element
		*/
		handleChaptersError(target) {
			const playerTrack = this.getTrackById(target.getAttribute("id"));
			playerTrack.isError = true;
			this.checkAllChaptersLoadedOrError();
		},
		/**
		* Once all captions/subtitles are loaded, check if we need to autoplay one of them.
		*/
		checkAllCaptionsLoadedOrError() {
			const subtitles = this.getSubtitles();
			if (subtitles.length === subtitles.filter(({ isLoaded, isError }) => isLoaded || isError).length) {
				this.removeCaptionsIfEmpty();
				this.checkForAutoPlay();
			}
		},
		/**
		* Once all chapters are loaded, determine which chapter file should be displayed as the chapters menu.
		*/
		checkAllChaptersLoadedOrError() {
			const chapters = this.getChapters(), readyChapters = chapters.filter(({ isLoaded }) => isLoaded);
			if (chapters.length === chapters.filter(({ isLoaded, isError }) => isLoaded || isError).length) {
				if (readyChapters.length === 0) this.chaptersButton.remove();
				else {
					let langChapter = readyChapters.find(({ srclang }) => srclang === this.options.chaptersLanguage);
					langChapter = langChapter || readyChapters.find(({ srclang }) => srclang === i18n.lang);
					if (readyChapters.length === 1 || !langChapter) this.drawChapters(readyChapters[0].trackId);
					else this.drawChapters(langChapter.trackId);
				}
			}
		},
		/**
		*
		* @param {String} trackId, or "none" to disable captions
		*/
		setTrack(trackId) {
			const t = this, radios = t.captionsButton.querySelectorAll("input[type=\"radio\"]"), captions = t.captionsButton.querySelectorAll(`.${t.options.classPrefix}captions-selected`), track = t.captionsButton.querySelector(`input[value="${trackId}"]`);
			for (let i = 0; i < radios.length; i++) radios[i].checked = false;
			for (let i = 0; i < captions.length; i++) removeClass(captions[i], `${t.options.classPrefix}captions-selected`);
			track.checked = true;
			const labels = siblings(track, (el) => hasClass(el, `${t.options.classPrefix}captions-selector-label`));
			for (let i = 0; i < labels.length; i++) addClass(labels[i], `${t.options.classPrefix}captions-selected`);
			if (trackId === "none") {
				t.selectedTrack = null;
				removeClass(t.captionsButton, `${t.options.classPrefix}captions-enabled`);
				t.deactivateVideoTracks();
			} else {
				const track = t.getTrackById(trackId);
				if (track) {
					if (t.selectedTrack === null) addClass(t.captionsButton, `${t.options.classPrefix}captions-enabled`);
					t.selectedTrack = track;
					t.activateVideoTrack(t.selectedTrack.srclang);
				}
			}
			const event = createEvent("captionschange", t.media);
			event.detail.caption = t.selectedTrack;
			t.media.dispatchEvent(event);
		},
		/**
		* Set mode for all tracks to 'hidden' (causes player to load them).
		*/
		hideAllTracks() {
			if (this.node.textTracks) for (let i = 0; i < this.node.textTracks.length; i++) this.node.textTracks[i].mode = "hidden";
		},
		/**
		* Hide all subtitles/captions.
		*/
		deactivateVideoTracks() {
			if (this.node.textTracks) for (let i = 0; i < this.node.textTracks.length; i++) {
				const track = this.node.textTracks[i];
				if (track.kind === "subtitles" || track.kind === "captions") track.mode = "hidden";
			}
			if (this.options.toggleCaptionsButtonWhenOnlyOne && this.getSubtitles().length === 1) this.captionsButton.classList.remove(`${this.options.classPrefix}captions-button-toggle-on`);
		},
		/**
		* Display a specific language and hide all other subtitles/captions.
		* @param {string} srclang Language code of the subtitles to display
		*/
		activateVideoTrack(srclang) {
			for (let i = 0; i < this.node.textTracks.length; i++) {
				const track = this.node.textTracks[i];
				if (track.kind === "subtitles" || track.kind === "captions") {
					if (track.language === srclang) {
						track.mode = "showing";
						if (this.options.toggleCaptionsButtonWhenOnlyOne && this.getSubtitles().length === 1) this.captionsButton.classList.add(`${this.options.classPrefix}captions-button-toggle-on`);
					} else track.mode = "hidden";
				}
			}
		},
		/**
		* Check if we need to start playing any subtitle track.
		*/
		checkForAutoPlay() {
			const readySubtitles = this.getSubtitles().filter(({ isError }) => !isError), autoplayTrack = readySubtitles.find(({ srclang }) => this.options.autoplayCaptionLanguage === srclang) || readySubtitles.find(({ isDefault }) => isDefault);
			if (autoplayTrack) {
				if (this.options.toggleCaptionsButtonWhenOnlyOne && readySubtitles.length === 1 && this.captionsButton) this.captionsButton.dispatchEvent(createEvent("click", this.captionsButton));
				else {
					const target = import_document.default.getElementById(`${autoplayTrack.trackId}-btn`);
					if (target) {
						target.checked = true;
						target.dispatchEvent(createEvent("click", target));
					}
				}
			}
		},
		/**
		* Enable the input for the caption/subtitle and remove the "loading" notification from the label.
		* @param {object} track
		*/
		enableTrackButton(track) {
			const t = this, lang = track.srclang, target = import_document.default.getElementById(`${track.trackId}-btn`);
			if (!target) return;
			let label = track.label;
			if (label === "") label = i18n.t(mejs$1.language.codes[lang]) || lang;
			target.disabled = false;
			const targetSiblings = siblings(target, (el) => hasClass(el, `${t.options.classPrefix}captions-selector-label`));
			for (let i = 0; i < targetSiblings.length; i++) targetSiblings[i].innerHTML = label;
		},
		/**
		* Removes a track button.
		* @param {object} track
		*/
		removeTrackButton(track) {
			const element = import_document.default.getElementById(`${track.trackId}-btn`);
			if (element) {
				const button = element.closest("li");
				if (button) button.remove();
			}
		},
		/**
		* Adds a new track button.
		* @param {object} track
		*/
		addTrackButton(track) {
			const t = this, label = track.label || i18n.t(mejs$1.language.codes[track.srclang]) || track.srclang;
			t.captionsButton.querySelector("ul").innerHTML += `<li class="${t.options.classPrefix}captions-selector-list-item"><input type="radio" class="${t.options.classPrefix}captions-selector-input" name="${t.id}_captions" id="${track.trackId}-btn" value="${track.trackId}" disabled><label class="${t.options.classPrefix}captions-selector-label"for="${track.trackId}">${label} (loading)</label></li>`;
		},
		/**
		* If no captions exist, remove the button.
		*/
		removeCaptionsIfEmpty() {
			if (this.captionsButton && this.options.hideCaptionsButtonWhenEmpty) {
				const subtitleCount = this.getSubtitles().filter(({ isError }) => !isError).length;
				this.captionsButton.style.display = subtitleCount > 0 ? "" : "none";
				this.setControlsSize();
			}
		},
		/**
		* Draw the chapters menu.
		*/
		drawChapters(chapterTrackId) {
			const t = this, chapter = this.node.textTracks.getTrackById(chapterTrackId), numberOfChapters = chapter.cues.length;
			if (!numberOfChapters) return;
			t.chaptersButton.querySelector("ul").innerHTML = "";
			for (let i = 0; i < numberOfChapters; i++) t.chaptersButton.querySelector("ul").innerHTML += `<li class="${t.options.classPrefix}chapters-selector-list-item" role="menuitemcheckbox" aria-live="polite" aria-disabled="false" aria-checked="false"><input type="radio" class="${t.options.classPrefix}captions-selector-input" name="${t.id}_chapters" id="${t.id}_chapters_${i}" value="${chapter.cues[i].startTime}" disabled><label class="${t.options.classPrefix}chapters-selector-label"for="${t.id}_chapters_${i}">${chapter.cues[i].text}</label></li>`;
			const radios = t.chaptersButton.querySelectorAll("input[type=\"radio\"]"), labels = t.chaptersButton.querySelectorAll(`.${t.options.classPrefix}chapters-selector-label`);
			for (let i = 0; i < radios.length; i++) {
				radios[i].disabled = false;
				radios[i].checked = false;
				radios[i].addEventListener("click", function(e) {
					const self = this, listItems = t.chaptersButton.querySelectorAll("li"), label = siblings(self, (el) => hasClass(el, `${t.options.classPrefix}chapters-selector-label`))[0];
					self.checked = true;
					self.parentNode.setAttribute("aria-checked", true);
					addClass(label, `${t.options.classPrefix}chapters-selected`);
					removeClass(t.chaptersButton.querySelector(`.${t.options.classPrefix}chapters-selected`), `${t.options.classPrefix}chapters-selected`);
					for (let i = 0; i < listItems.length; i++) listItems[i].setAttribute("aria-checked", false);
					if (typeof (e.keyCode || e.which) === "undefined") setTimeout(function() {
						t.getElement(t.container).focus();
					}, 500);
					t.media.setCurrentTime(parseFloat(self.value));
					if (t.media.paused) t.media.play();
				});
			}
			for (let i = 0; i < labels.length; i++) labels[i].addEventListener("click", function(e) {
				const radio = siblings(this, (el) => el.tagName === "INPUT")[0], event = createEvent("click", radio);
				radio.dispatchEvent(event);
				e.preventDefault();
			});
		},
		/**
		* Get a track object using its id.
		* @param {string} trackId
		* @returns {object|undefined} The track object with the given id or undefined if it doesn't exist.
		*/
		getTrackById(trackId) {
			return this.tracks.find((track) => track.trackId === trackId);
		},
		/**
		* Fetch all chapter tracks.
		* @returns {object[]} Array containing all track of type "chapters"
		*/
		getChapters() {
			return this.tracks.filter(({ kind }) => kind === "chapters");
		},
		/**
		* Fetch all subtitle/captions tracks.
		* @returns {object[]} Array containing all track of type "subtitles"/"captions".
		*/
		getSubtitles() {
			return this.tracks.filter(({ kind }) => kind === "subtitles" || kind === "captions");
		},
		/**
		* Perform binary search to look for proper track index
		*
		* @param {Object[]} tracks
		* @param {Number} currentTime
		* @return {Number}
		*/
		searchTrackPosition(tracks, currentTime) {
			let lo = 0, hi = tracks.length - 1, mid, start, stop;
			while (lo <= hi) {
				mid = lo + hi >> 1;
				start = tracks[mid].start;
				stop = tracks[mid].stop;
				if (currentTime >= start && currentTime < stop) return mid;
				else if (start < currentTime) lo = mid + 1;
				else if (start > currentTime) hi = mid - 1;
			}
			return -1;
		}
	});
	/**
	* Map all possible languages with their respective code
	*
	* @constructor
	*/
	mejs$1.language = { codes: {
		af: "mejs.afrikaans",
		sq: "mejs.albanian",
		ar: "mejs.arabic",
		be: "mejs.belarusian",
		bg: "mejs.bulgarian",
		ca: "mejs.catalan",
		zh: "mejs.chinese",
		"zh-cn": "mejs.chinese-simplified",
		"zh-tw": "mejs.chines-traditional",
		hr: "mejs.croatian",
		cs: "mejs.czech",
		da: "mejs.danish",
		nl: "mejs.dutch",
		en: "mejs.english",
		et: "mejs.estonian",
		fl: "mejs.filipino",
		fi: "mejs.finnish",
		fr: "mejs.french",
		gl: "mejs.galician",
		de: "mejs.german",
		el: "mejs.greek",
		ht: "mejs.haitian-creole",
		iw: "mejs.hebrew",
		hi: "mejs.hindi",
		hu: "mejs.hungarian",
		is: "mejs.icelandic",
		id: "mejs.indonesian",
		ga: "mejs.irish",
		it: "mejs.italian",
		ja: "mejs.japanese",
		ko: "mejs.korean",
		lv: "mejs.latvian",
		lt: "mejs.lithuanian",
		mk: "mejs.macedonian",
		ms: "mejs.malay",
		mt: "mejs.maltese",
		no: "mejs.norwegian",
		fa: "mejs.persian",
		pl: "mejs.polish",
		pt: "mejs.portuguese",
		ro: "mejs.romanian",
		ru: "mejs.russian",
		sr: "mejs.serbian",
		sk: "mejs.slovak",
		sl: "mejs.slovenian",
		es: "mejs.spanish",
		sw: "mejs.swahili",
		sv: "mejs.swedish",
		tl: "mejs.tagalog",
		th: "mejs.thai",
		tr: "mejs.turkish",
		uk: "mejs.ukrainian",
		vi: "mejs.vietnamese",
		cy: "mejs.welsh",
		yi: "mejs.yiddish"
	} };
	// src/js/features/volume.js
	/**
	* Volume button
	*
	* This feature enables the displaying of a Volume button in the control bar, and also contains logic to manipulate its
	* events, such as sliding up/down (or left/right, if vertical), muting/unmuting media, etc.
	*/
	Object.assign(config, {
		/**
		* @type {?String}
		*/
		muteText: null,
		/**
		* @type {?String}
		*/
		unmuteText: null,
		/**
		* @type {?String}
		*/
		allyVolumeControlText: null,
		/**
		* @type {Boolean}
		*/
		hideVolumeOnTouchDevices: true,
		/**
		* @type {String}
		*/
		audioVolume: "horizontal",
		/**
		* @type {String}
		*/
		videoVolume: "vertical",
		/**
		* Initial volume when the player starts (overridden by user cookie)
		* @type {Number}
		*/
		startVolume: .8
	});
	Object.assign(MediaElementPlayer.prototype, { 
	/**
	* Feature constructor.
	*
	* Always has to be prefixed with `build` and the name that will be used in MepDefaults.features list
	* @param {MediaElementPlayer} player
	* @param {HTMLElement} controls
	* @param {HTMLElement} layers
	* @param {HTMLElement} media
	*/
buildvolume(player, controls, layers, media) {
		if ((IS_ANDROID || IS_IOS) && this.options.hideVolumeOnTouchDevices) return;
		const t = this, mode = t.isVideo ? t.options.videoVolume : t.options.audioVolume, muteText = isString(t.options.muteText) ? t.options.muteText : i18n.t("mejs.mute"), unmuteText = isString(t.options.unmuteText) ? t.options.unmuteText : i18n.t("mejs.unmute"), volumeControlText = isString(t.options.allyVolumeControlText) ? t.options.allyVolumeControlText : i18n.t("mejs.volume-help-text"), mute = import_document.default.createElement("div");
		mute.className = `${t.options.classPrefix}button ${t.options.classPrefix}volume-button ${t.options.classPrefix}mute`;
		mute.innerHTML = mode === "horizontal" ? generateControlButton(t.id, muteText, muteText, `${t.media.options.iconSprite}`, ["icon-mute", "icon-unmute"], `${t.options.classPrefix}`, "", `${t.options.classPrefix}horizontal-volume-slider`) : generateControlButton(t.id, muteText, muteText, `${t.media.options.iconSprite}`, ["icon-mute", "icon-unmute"], `${t.options.classPrefix}`, "", `${t.options.classPrefix}volume-slider`) + `<a class="${t.options.classPrefix}volume-slider" aria-label="${i18n.t("mejs.volume-slider")}" aria-valuemin="0" aria-valuemax="100" role="slider" aria-orientation="vertical"><span class="${t.options.classPrefix}offscreen" id="${t.options.classPrefix}volume-slider">${volumeControlText}</span><div class="${t.options.classPrefix}volume-total"><div class="${t.options.classPrefix}volume-current"></div><div class="${t.options.classPrefix}volume-handle"></div></div></a>`;
		t.addControlElement(mute, "volume");
		t.options.keyActions.push({
			keys: [38],
			action: (player) => {
				const volumeSlider = player.getElement(player.container).querySelector(`.${t.options.classPrefix}volume-slider`);
				if (volumeSlider && volumeSlider.matches(":focus")) volumeSlider.style.display = "block";
				if (player.isVideo) {
					player.showControls();
					player.startControlsTimer();
				}
				const newVolume = Math.min(player.volume + .1, 1);
				player.setVolume(newVolume);
				if (newVolume > 0) player.setMuted(false);
			}
		}, {
			keys: [40],
			action: (player) => {
				const volumeSlider = player.getElement(player.container).querySelector(`.${t.options.classPrefix}volume-slider`);
				if (volumeSlider) volumeSlider.style.display = "block";
				if (player.isVideo) {
					player.showControls();
					player.startControlsTimer();
				}
				const newVolume = Math.max(player.volume - .1, 0);
				player.setVolume(newVolume);
				if (newVolume <= .1) player.setMuted(true);
			}
		}, {
			keys: [77],
			action: (player) => {
				const volumeSlider = player.getElement(player.container).querySelector(`.${t.options.classPrefix}volume-slider`);
				if (volumeSlider) volumeSlider.style.display = "block";
				if (player.isVideo) {
					player.showControls();
					player.startControlsTimer();
				}
				if (player.media.muted) player.setMuted(false);
				else player.setMuted(true);
			}
		});
		if (mode === "horizontal") {
			const anchor = import_document.default.createElement("a");
			anchor.className = `${t.options.classPrefix}horizontal-volume-slider`;
			anchor.setAttribute("aria-label", i18n.t("mejs.volume-slider"));
			anchor.setAttribute("aria-valuemin", 0);
			anchor.setAttribute("aria-valuemax", 100);
			anchor.setAttribute("aria-valuenow", 100);
			anchor.setAttribute("role", "slider");
			anchor.innerHTML += `<span class="${t.options.classPrefix}offscreen" id="${t.options.classPrefix}horizontal-volume-slider">${volumeControlText}</span><div class="${t.options.classPrefix}horizontal-volume-total"><div class="${t.options.classPrefix}horizontal-volume-current"></div><div class="${t.options.classPrefix}horizontal-volume-handle"></div></div>`;
			mute.parentNode.insertBefore(anchor, mute.nextSibling);
		}
		let mouseIsDown = false, mouseIsOver = false, modified = false, updateVolumeSlider = () => {
			const volume = Math.floor(media.volume * 100);
			volumeSlider.setAttribute("aria-valuenow", volume);
			volumeSlider.setAttribute("aria-valuetext", `${volume}%`);
		};
		const volumeSlider = mode === "vertical" ? t.getElement(t.container).querySelector(`.${t.options.classPrefix}volume-slider`) : t.getElement(t.container).querySelector(`.${t.options.classPrefix}horizontal-volume-slider`), volumeTotal = mode === "vertical" ? t.getElement(t.container).querySelector(`.${t.options.classPrefix}volume-total`) : t.getElement(t.container).querySelector(`.${t.options.classPrefix}horizontal-volume-total`), volumeCurrent = mode === "vertical" ? t.getElement(t.container).querySelector(`.${t.options.classPrefix}volume-current`) : t.getElement(t.container).querySelector(`.${t.options.classPrefix}horizontal-volume-current`), volumeHandle = mode === "vertical" ? t.getElement(t.container).querySelector(`.${t.options.classPrefix}volume-handle`) : t.getElement(t.container).querySelector(`.${t.options.classPrefix}horizontal-volume-handle`), positionVolumeHandle = (volume) => {
			if (volume === null || isNaN(volume) || volume === void 0) return;
			volume = Math.max(0, volume);
			volume = Math.min(volume, 1);
			if (volume === 0) {
				removeClass(mute, `${t.options.classPrefix}mute`);
				addClass(mute, `${t.options.classPrefix}unmute`);
				const button = mute.firstElementChild;
				button.setAttribute("title", unmuteText);
				button.setAttribute("aria-label", unmuteText);
			} else {
				removeClass(mute, `${t.options.classPrefix}unmute`);
				addClass(mute, `${t.options.classPrefix}mute`);
				const button = mute.firstElementChild;
				button.setAttribute("title", muteText);
				button.setAttribute("aria-label", muteText);
			}
			const volumePercentage = `${volume * 100}%`, volumeStyles = getComputedStyle(volumeHandle);
			if (mode === "vertical") {
				volumeCurrent.style.bottom = 0;
				volumeCurrent.style.height = volumePercentage;
				volumeHandle.style.bottom = volumePercentage;
				volumeHandle.style.marginBottom = `${-parseFloat(volumeStyles.height) / 2}px`;
			} else {
				volumeCurrent.style.left = 0;
				volumeCurrent.style.width = volumePercentage;
				volumeHandle.style.left = volumePercentage;
				volumeHandle.style.marginLeft = `${-parseFloat(volumeStyles.width) / 2}px`;
			}
		}, handleVolumeMove = (e) => {
			const totalOffset = offset(volumeTotal), volumeStyles = getComputedStyle(volumeTotal);
			modified = true;
			let volume = null;
			if (mode === "vertical") {
				const railHeight = parseFloat(volumeStyles.height);
				volume = (railHeight - (e.pageY - totalOffset.top)) / railHeight;
				if (totalOffset.top === 0 || totalOffset.left === 0) return;
			} else {
				const railWidth = parseFloat(volumeStyles.width);
				volume = (e.pageX - totalOffset.left) / railWidth;
			}
			volume = Math.max(0, volume);
			volume = Math.min(volume, 1);
			positionVolumeHandle(volume);
			t.setMuted(volume === 0);
			t.setVolume(volume);
			e.preventDefault();
			e.stopPropagation();
		}, toggleMute = () => {
			if (t.muted) {
				positionVolumeHandle(0);
				removeClass(mute, `${t.options.classPrefix}mute`);
				addClass(mute, `${t.options.classPrefix}unmute`);
			} else {
				positionVolumeHandle(media.volume);
				removeClass(mute, `${t.options.classPrefix}unmute`);
				addClass(mute, `${t.options.classPrefix}mute`);
			}
		};
		player.getElement(player.container).addEventListener("keydown", (e) => {
			if (!!!e.target.closest(`.${t.options.classPrefix}container`) && mode === "vertical") volumeSlider.style.display = "none";
		});
		mute.addEventListener("mouseenter", (e) => {
			if (e.target === mute) {
				volumeSlider.style.display = "block";
				mouseIsOver = true;
				e.preventDefault();
				e.stopPropagation();
			}
		});
		mute.addEventListener("focusin", () => {
			volumeSlider.style.display = "block";
			mouseIsOver = true;
		});
		mute.addEventListener("focusout", (e) => {
			if ((!e.relatedTarget || e.relatedTarget && !e.relatedTarget.matches(`.${t.options.classPrefix}volume-slider`)) && mode === "vertical") volumeSlider.style.display = "none";
		});
		mute.addEventListener("mouseleave", () => {
			mouseIsOver = false;
			if (!mouseIsDown && mode === "vertical") volumeSlider.style.display = "none";
		});
		mute.addEventListener("focusout", () => {
			mouseIsOver = false;
		});
		mute.addEventListener("keydown", (e) => {
			if (t.options.enableKeyboard && t.options.keyActions.length) {
				let keyCode = e.which || e.keyCode || 0, volume = media.volume;
				switch (keyCode) {
					case 38:
						volume = Math.min(volume + .1, 1);
						break;
					case 40:
						volume = Math.max(0, volume - .1);
						break;
					default: return true;
				}
				mouseIsDown = false;
				positionVolumeHandle(volume);
				media.setVolume(volume);
				e.preventDefault();
				e.stopPropagation();
			}
		});
		mute.querySelector("button").addEventListener("click", () => {
			media.setMuted(!media.muted);
			const event = createEvent("volumechange", media);
			media.dispatchEvent(event);
		});
		volumeSlider.addEventListener("dragstart", () => false);
		volumeSlider.addEventListener("mouseover", () => {
			mouseIsOver = true;
		});
		volumeSlider.addEventListener("focusin", () => {
			volumeSlider.style.display = "block";
			mouseIsOver = true;
		});
		volumeSlider.addEventListener("focusout", () => {
			mouseIsOver = false;
			if (!mouseIsDown && mode === "vertical") volumeSlider.style.display = "none";
		});
		volumeSlider.addEventListener("mousedown", (e) => {
			handleVolumeMove(e);
			t.globalBind("mousemove.vol", (event) => {
				const target = event.target;
				const targetHasClosest = typeof target.closest == "function";
				const targetSliderElement = target.closest(mode === "vertical" ? `.${t.options.classPrefix}volume-slider` : `.${t.options.classPrefix}horizontal-volume-slider`);
				if (mouseIsDown && (target === volumeSlider || targetHasClosest && targetSliderElement)) handleVolumeMove(event);
			});
			t.globalBind("mouseup.vol", () => {
				mouseIsDown = false;
				if (!mouseIsOver && mode === "vertical") volumeSlider.style.display = "none";
			});
			mouseIsDown = true;
			e.preventDefault();
			e.stopPropagation();
		});
		media.addEventListener("volumechange", (e) => {
			if (!mouseIsDown) toggleMute();
			updateVolumeSlider(e);
		});
		let rendered = false;
		media.addEventListener("rendererready", function() {
			if (!modified) setTimeout(() => {
				rendered = true;
				if (player.options.startVolume === 0 || media.originalNode.muted) media.setMuted(true);
				media.setVolume(player.options.startVolume);
				t.setControlsSize();
			}, 250);
		});
		media.addEventListener("loadedmetadata", function() {
			setTimeout(() => {
				if (!modified && !rendered) {
					if (player.options.startVolume === 0 || media.originalNode.muted) media.setMuted(true);
					if (player.options.startVolume === 0) player.options.startVolume = 0;
					media.setVolume(player.options.startVolume);
					t.setControlsSize();
				}
				rendered = false;
			}, 250);
		});
		if (player.options.startVolume === 0 || media.originalNode.muted) {
			media.setMuted(true);
			if (player.options.startVolume === 0) player.options.startVolume = 0;
			toggleMute();
		}
		t.getElement(t.container).addEventListener("controlsresize", () => {
			toggleMute();
		});
	} });
})();
