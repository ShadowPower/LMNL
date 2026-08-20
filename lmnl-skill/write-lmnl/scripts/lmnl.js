#!/usr/bin/env node
'use strict';

// This file is generated from LMNL Studio's parser, serializer and MIDI adapter.
// Rebuild from the llm-midi repository when those implementations change.

var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/@tonejs/midi/build/Midi.js
var require_Midi = __commonJS({
  "node_modules/@tonejs/midi/build/Midi.js"(exports2, module2) {
    !(function(t, e) {
      if ("object" == typeof exports2 && "object" == typeof module2) module2.exports = e();
      else if ("function" == typeof define && define.amd) define([], e);
      else {
        var r = e();
        for (var n in r) ("object" == typeof exports2 ? exports2 : t)[n] = r[n];
      }
    })("undefined" != typeof self ? self : exports2, (function() {
      return (() => {
        var t = { 507: (t2, e2, r2) => {
          "use strict";
          function n(t3) {
            var e3 = [];
            return i(t3, e3), e3;
          }
          function i(t3, e3) {
            for (var r3 = 0; r3 < t3.length; r3++) {
              var n2 = t3[r3];
              Array.isArray(n2) ? i(n2, e3) : e3.push(n2);
            }
          }
          r2.r(e2), r2.d(e2, { flatten: () => n });
        }, 289: (t2, e2, r2) => {
          e2.parseMidi = r2(666), e2.writeMidi = r2(865);
        }, 666: (t2) => {
          function e2(t3) {
            for (var e3, n = new r2(t3), i = []; !n.eof(); ) {
              var a = o();
              i.push(a);
            }
            return i;
            function o() {
              var t4 = {};
              t4.deltaTime = n.readVarInt();
              var r3 = n.readUInt8();
              if (240 == (240 & r3)) {
                if (255 !== r3) {
                  if (240 == r3) return t4.type = "sysEx", a2 = n.readVarInt(), t4.data = n.readBytes(a2), t4;
                  if (247 == r3) return t4.type = "endSysEx", a2 = n.readVarInt(), t4.data = n.readBytes(a2), t4;
                  throw "Unrecognised MIDI event type byte: " + r3;
                }
                t4.meta = true;
                var i2 = n.readUInt8(), a2 = n.readVarInt();
                switch (i2) {
                  case 0:
                    if (t4.type = "sequenceNumber", 2 !== a2) throw "Expected length for sequenceNumber event is 2, got " + a2;
                    return t4.number = n.readUInt16(), t4;
                  case 1:
                    return t4.type = "text", t4.text = n.readString(a2), t4;
                  case 2:
                    return t4.type = "copyrightNotice", t4.text = n.readString(a2), t4;
                  case 3:
                    return t4.type = "trackName", t4.text = n.readString(a2), t4;
                  case 4:
                    return t4.type = "instrumentName", t4.text = n.readString(a2), t4;
                  case 5:
                    return t4.type = "lyrics", t4.text = n.readString(a2), t4;
                  case 6:
                    return t4.type = "marker", t4.text = n.readString(a2), t4;
                  case 7:
                    return t4.type = "cuePoint", t4.text = n.readString(a2), t4;
                  case 32:
                    if (t4.type = "channelPrefix", 1 != a2) throw "Expected length for channelPrefix event is 1, got " + a2;
                    return t4.channel = n.readUInt8(), t4;
                  case 33:
                    if (t4.type = "portPrefix", 1 != a2) throw "Expected length for portPrefix event is 1, got " + a2;
                    return t4.port = n.readUInt8(), t4;
                  case 47:
                    if (t4.type = "endOfTrack", 0 != a2) throw "Expected length for endOfTrack event is 0, got " + a2;
                    return t4;
                  case 81:
                    if (t4.type = "setTempo", 3 != a2) throw "Expected length for setTempo event is 3, got " + a2;
                    return t4.microsecondsPerBeat = n.readUInt24(), t4;
                  case 84:
                    if (t4.type = "smpteOffset", 5 != a2) throw "Expected length for smpteOffset event is 5, got " + a2;
                    var o2 = n.readUInt8();
                    return t4.frameRate = { 0: 24, 32: 25, 64: 29, 96: 30 }[96 & o2], t4.hour = 31 & o2, t4.min = n.readUInt8(), t4.sec = n.readUInt8(), t4.frame = n.readUInt8(), t4.subFrame = n.readUInt8(), t4;
                  case 88:
                    if (t4.type = "timeSignature", 4 != a2) throw "Expected length for timeSignature event is 4, got " + a2;
                    return t4.numerator = n.readUInt8(), t4.denominator = 1 << n.readUInt8(), t4.metronome = n.readUInt8(), t4.thirtyseconds = n.readUInt8(), t4;
                  case 89:
                    if (t4.type = "keySignature", 2 != a2) throw "Expected length for keySignature event is 2, got " + a2;
                    return t4.key = n.readInt8(), t4.scale = n.readUInt8(), t4;
                  case 127:
                    return t4.type = "sequencerSpecific", t4.data = n.readBytes(a2), t4;
                  default:
                    return t4.type = "unknownMeta", t4.data = n.readBytes(a2), t4.metatypeByte = i2, t4;
                }
              } else {
                var s;
                if (0 == (128 & r3)) {
                  if (null === e3) throw "Running status byte encountered before status byte";
                  s = r3, r3 = e3, t4.running = true;
                } else s = n.readUInt8(), e3 = r3;
                var c = r3 >> 4;
                switch (t4.channel = 15 & r3, c) {
                  case 8:
                    return t4.type = "noteOff", t4.noteNumber = s, t4.velocity = n.readUInt8(), t4;
                  case 9:
                    var u = n.readUInt8();
                    return t4.type = 0 === u ? "noteOff" : "noteOn", t4.noteNumber = s, t4.velocity = u, 0 === u && (t4.byte9 = true), t4;
                  case 10:
                    return t4.type = "noteAftertouch", t4.noteNumber = s, t4.amount = n.readUInt8(), t4;
                  case 11:
                    return t4.type = "controller", t4.controllerType = s, t4.value = n.readUInt8(), t4;
                  case 12:
                    return t4.type = "programChange", t4.programNumber = s, t4;
                  case 13:
                    return t4.type = "channelAftertouch", t4.amount = s, t4;
                  case 14:
                    return t4.type = "pitchBend", t4.value = s + (n.readUInt8() << 7) - 8192, t4;
                  default:
                    throw "Unrecognised MIDI event type: " + c;
                }
              }
            }
          }
          function r2(t3) {
            this.buffer = t3, this.bufferLen = this.buffer.length, this.pos = 0;
          }
          r2.prototype.eof = function() {
            return this.pos >= this.bufferLen;
          }, r2.prototype.readUInt8 = function() {
            var t3 = this.buffer[this.pos];
            return this.pos += 1, t3;
          }, r2.prototype.readInt8 = function() {
            var t3 = this.readUInt8();
            return 128 & t3 ? t3 - 256 : t3;
          }, r2.prototype.readUInt16 = function() {
            return (this.readUInt8() << 8) + this.readUInt8();
          }, r2.prototype.readInt16 = function() {
            var t3 = this.readUInt16();
            return 32768 & t3 ? t3 - 65536 : t3;
          }, r2.prototype.readUInt24 = function() {
            return (this.readUInt8() << 16) + (this.readUInt8() << 8) + this.readUInt8();
          }, r2.prototype.readInt24 = function() {
            var t3 = this.readUInt24();
            return 8388608 & t3 ? t3 - 16777216 : t3;
          }, r2.prototype.readUInt32 = function() {
            return (this.readUInt8() << 24) + (this.readUInt8() << 16) + (this.readUInt8() << 8) + this.readUInt8();
          }, r2.prototype.readBytes = function(t3) {
            var e3 = this.buffer.slice(this.pos, this.pos + t3);
            return this.pos += t3, e3;
          }, r2.prototype.readString = function(t3) {
            var e3 = this.readBytes(t3);
            return String.fromCharCode.apply(null, e3);
          }, r2.prototype.readVarInt = function() {
            for (var t3 = 0; !this.eof(); ) {
              var e3 = this.readUInt8();
              if (!(128 & e3)) return t3 + e3;
              t3 += 127 & e3, t3 <<= 7;
            }
            return t3;
          }, r2.prototype.readChunk = function() {
            var t3 = this.readString(4), e3 = this.readUInt32();
            return { id: t3, length: e3, data: this.readBytes(e3) };
          }, t2.exports = function(t3) {
            var n = new r2(t3), i = n.readChunk();
            if ("MThd" != i.id) throw "Bad MIDI file.  Expected 'MHdr', got: '" + i.id + "'";
            for (var a = (function(t4) {
              var e3 = new r2(t4), n2 = { format: e3.readUInt16(), numTracks: e3.readUInt16() }, i2 = e3.readUInt16();
              return 32768 & i2 ? (n2.framesPerSecond = 256 - (i2 >> 8), n2.ticksPerFrame = 255 & i2) : n2.ticksPerBeat = i2, n2;
            })(i.data), o = [], s = 0; !n.eof() && s < a.numTracks; s++) {
              var c = n.readChunk();
              if ("MTrk" != c.id) throw "Bad MIDI file.  Expected 'MTrk', got: '" + c.id + "'";
              var u = e2(c.data);
              o.push(u);
            }
            return { header: a, tracks: o };
          };
        }, 865: (t2) => {
          function e2(t3, e3, i) {
            var a, o = new n(), s = e3.length, c = null;
            for (a = 0; a < s; a++) false !== i.running && (i.running || e3[a].running) || (c = null), c = r2(o, e3[a], c, i.useByte9ForNoteOff);
            t3.writeChunk("MTrk", o.buffer);
          }
          function r2(t3, e3, r3, n2) {
            var i = e3.type, a = e3.deltaTime, o = e3.text || "", s = e3.data || [], c = null;
            switch (t3.writeVarInt(a), i) {
              case "sequenceNumber":
                t3.writeUInt8(255), t3.writeUInt8(0), t3.writeVarInt(2), t3.writeUInt16(e3.number);
                break;
              case "text":
                t3.writeUInt8(255), t3.writeUInt8(1), t3.writeVarInt(o.length), t3.writeString(o);
                break;
              case "copyrightNotice":
                t3.writeUInt8(255), t3.writeUInt8(2), t3.writeVarInt(o.length), t3.writeString(o);
                break;
              case "trackName":
                t3.writeUInt8(255), t3.writeUInt8(3), t3.writeVarInt(o.length), t3.writeString(o);
                break;
              case "instrumentName":
                t3.writeUInt8(255), t3.writeUInt8(4), t3.writeVarInt(o.length), t3.writeString(o);
                break;
              case "lyrics":
                t3.writeUInt8(255), t3.writeUInt8(5), t3.writeVarInt(o.length), t3.writeString(o);
                break;
              case "marker":
                t3.writeUInt8(255), t3.writeUInt8(6), t3.writeVarInt(o.length), t3.writeString(o);
                break;
              case "cuePoint":
                t3.writeUInt8(255), t3.writeUInt8(7), t3.writeVarInt(o.length), t3.writeString(o);
                break;
              case "channelPrefix":
                t3.writeUInt8(255), t3.writeUInt8(32), t3.writeVarInt(1), t3.writeUInt8(e3.channel);
                break;
              case "portPrefix":
                t3.writeUInt8(255), t3.writeUInt8(33), t3.writeVarInt(1), t3.writeUInt8(e3.port);
                break;
              case "endOfTrack":
                t3.writeUInt8(255), t3.writeUInt8(47), t3.writeVarInt(0);
                break;
              case "setTempo":
                t3.writeUInt8(255), t3.writeUInt8(81), t3.writeVarInt(3), t3.writeUInt24(e3.microsecondsPerBeat);
                break;
              case "smpteOffset":
                t3.writeUInt8(255), t3.writeUInt8(84), t3.writeVarInt(5);
                var u = 31 & e3.hour | { 24: 0, 25: 32, 29: 64, 30: 96 }[e3.frameRate];
                t3.writeUInt8(u), t3.writeUInt8(e3.min), t3.writeUInt8(e3.sec), t3.writeUInt8(e3.frame), t3.writeUInt8(e3.subFrame);
                break;
              case "timeSignature":
                t3.writeUInt8(255), t3.writeUInt8(88), t3.writeVarInt(4), t3.writeUInt8(e3.numerator);
                var h = 255 & Math.floor(Math.log(e3.denominator) / Math.LN2);
                t3.writeUInt8(h), t3.writeUInt8(e3.metronome), t3.writeUInt8(e3.thirtyseconds || 8);
                break;
              case "keySignature":
                t3.writeUInt8(255), t3.writeUInt8(89), t3.writeVarInt(2), t3.writeInt8(e3.key), t3.writeUInt8(e3.scale);
                break;
              case "sequencerSpecific":
                t3.writeUInt8(255), t3.writeUInt8(127), t3.writeVarInt(s.length), t3.writeBytes(s);
                break;
              case "unknownMeta":
                null != e3.metatypeByte && (t3.writeUInt8(255), t3.writeUInt8(e3.metatypeByte), t3.writeVarInt(s.length), t3.writeBytes(s));
                break;
              case "sysEx":
                t3.writeUInt8(240), t3.writeVarInt(s.length), t3.writeBytes(s);
                break;
              case "endSysEx":
                t3.writeUInt8(247), t3.writeVarInt(s.length), t3.writeBytes(s);
                break;
              case "noteOff":
                (c = (false !== n2 && e3.byte9 || n2 && 0 == e3.velocity ? 144 : 128) | e3.channel) !== r3 && t3.writeUInt8(c), t3.writeUInt8(e3.noteNumber), t3.writeUInt8(e3.velocity);
                break;
              case "noteOn":
                (c = 144 | e3.channel) !== r3 && t3.writeUInt8(c), t3.writeUInt8(e3.noteNumber), t3.writeUInt8(e3.velocity);
                break;
              case "noteAftertouch":
                (c = 160 | e3.channel) !== r3 && t3.writeUInt8(c), t3.writeUInt8(e3.noteNumber), t3.writeUInt8(e3.amount);
                break;
              case "controller":
                (c = 176 | e3.channel) !== r3 && t3.writeUInt8(c), t3.writeUInt8(e3.controllerType), t3.writeUInt8(e3.value);
                break;
              case "programChange":
                (c = 192 | e3.channel) !== r3 && t3.writeUInt8(c), t3.writeUInt8(e3.programNumber);
                break;
              case "channelAftertouch":
                (c = 208 | e3.channel) !== r3 && t3.writeUInt8(c), t3.writeUInt8(e3.amount);
                break;
              case "pitchBend":
                (c = 224 | e3.channel) !== r3 && t3.writeUInt8(c);
                var f = 8192 + e3.value, p = 127 & f, l = f >> 7 & 127;
                t3.writeUInt8(p), t3.writeUInt8(l);
                break;
              default:
                throw "Unrecognized event type: " + i;
            }
            return c;
          }
          function n() {
            this.buffer = [];
          }
          n.prototype.writeUInt8 = function(t3) {
            this.buffer.push(255 & t3);
          }, n.prototype.writeInt8 = n.prototype.writeUInt8, n.prototype.writeUInt16 = function(t3) {
            var e3 = t3 >> 8 & 255, r3 = 255 & t3;
            this.writeUInt8(e3), this.writeUInt8(r3);
          }, n.prototype.writeInt16 = n.prototype.writeUInt16, n.prototype.writeUInt24 = function(t3) {
            var e3 = t3 >> 16 & 255, r3 = t3 >> 8 & 255, n2 = 255 & t3;
            this.writeUInt8(e3), this.writeUInt8(r3), this.writeUInt8(n2);
          }, n.prototype.writeInt24 = n.prototype.writeUInt24, n.prototype.writeUInt32 = function(t3) {
            var e3 = t3 >> 24 & 255, r3 = t3 >> 16 & 255, n2 = t3 >> 8 & 255, i = 255 & t3;
            this.writeUInt8(e3), this.writeUInt8(r3), this.writeUInt8(n2), this.writeUInt8(i);
          }, n.prototype.writeInt32 = n.prototype.writeUInt32, n.prototype.writeBytes = function(t3) {
            this.buffer = this.buffer.concat(Array.prototype.slice.call(t3, 0));
          }, n.prototype.writeString = function(t3) {
            var e3, r3 = t3.length, n2 = [];
            for (e3 = 0; e3 < r3; e3++) n2.push(t3.codePointAt(e3));
            this.writeBytes(n2);
          }, n.prototype.writeVarInt = function(t3) {
            if (t3 < 0) throw "Cannot write negative variable-length integer";
            if (t3 <= 127) this.writeUInt8(t3);
            else {
              var e3 = t3, r3 = [];
              for (r3.push(127 & e3), e3 >>= 7; e3; ) {
                var n2 = 127 & e3 | 128;
                r3.push(n2), e3 >>= 7;
              }
              this.writeBytes(r3.reverse());
            }
          }, n.prototype.writeChunk = function(t3, e3) {
            this.writeString(t3), this.writeUInt32(e3.length), this.writeBytes(e3);
          }, t2.exports = function(t3, r3) {
            if ("object" != typeof t3) throw "Invalid MIDI data";
            r3 = r3 || {};
            var i, a = t3.header || {}, o = t3.tracks || [], s = o.length, c = new n();
            for ((function(t4, e3, r4) {
              var i2 = null == e3.format ? 1 : e3.format, a2 = 128;
              e3.timeDivision ? a2 = e3.timeDivision : e3.ticksPerFrame && e3.framesPerSecond ? a2 = -(255 & e3.framesPerSecond) << 8 | 255 & e3.ticksPerFrame : e3.ticksPerBeat && (a2 = 32767 & e3.ticksPerBeat);
              var o2 = new n();
              o2.writeUInt16(i2), o2.writeUInt16(r4), o2.writeUInt16(a2), t4.writeChunk("MThd", o2.buffer);
            })(c, a, s), i = 0; i < s; i++) e2(c, o[i], r3);
            return c.buffer;
          };
        }, 805: (t2, e2) => {
          "use strict";
          function r2(t3, e3, r3) {
            void 0 === r3 && (r3 = "ticks");
            var n = 0, i = t3.length, a = i;
            if (i > 0 && t3[i - 1][r3] <= e3) return i - 1;
            for (; n < a; ) {
              var o = Math.floor(n + (a - n) / 2), s = t3[o], c = t3[o + 1];
              if (s[r3] === e3) {
                for (var u = o; u < t3.length; u++) t3[u][r3] === e3 && (o = u);
                return o;
              }
              if (s[r3] < e3 && c[r3] > e3) return o;
              s[r3] > e3 ? a = o : s[r3] < e3 && (n = o + 1);
            }
            return -1;
          }
          Object.defineProperty(e2, "__esModule", { value: true }), e2.insert = e2.search = void 0, e2.search = r2, e2.insert = function(t3, e3, n) {
            if (void 0 === n && (n = "ticks"), t3.length) {
              var i = r2(t3, e3[n], n);
              t3.splice(i + 1, 0, e3);
            } else t3.push(e3);
          };
        }, 543: (t2, e2) => {
          "use strict";
          Object.defineProperty(e2, "__esModule", { value: true }), e2.ControlChange = e2.controlChangeIds = e2.controlChangeNames = void 0, e2.controlChangeNames = { 1: "modulationWheel", 2: "breath", 4: "footController", 5: "portamentoTime", 7: "volume", 8: "balance", 10: "pan", 64: "sustain", 65: "portamentoTime", 66: "sostenuto", 67: "softPedal", 68: "legatoFootswitch", 84: "portamentoControl" }, e2.controlChangeIds = Object.keys(e2.controlChangeNames).reduce((function(t3, r3) {
            return t3[e2.controlChangeNames[r3]] = r3, t3;
          }), {});
          var r2 = /* @__PURE__ */ new WeakMap(), n = /* @__PURE__ */ new WeakMap(), i = (function() {
            function t3(t4, e3) {
              r2.set(this, e3), n.set(this, t4.controllerType), this.ticks = t4.absoluteTime, this.value = t4.value;
            }
            return Object.defineProperty(t3.prototype, "number", { get: function() {
              return n.get(this);
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "name", { get: function() {
              return e2.controlChangeNames[this.number] ? e2.controlChangeNames[this.number] : null;
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "time", { get: function() {
              return r2.get(this).ticksToSeconds(this.ticks);
            }, set: function(t4) {
              var e3 = r2.get(this);
              this.ticks = e3.secondsToTicks(t4);
            }, enumerable: false, configurable: true }), t3.prototype.toJSON = function() {
              return { number: this.number, ticks: this.ticks, time: this.time, value: this.value };
            }, t3;
          })();
          e2.ControlChange = i;
        }, 906: (t2, e2, r2) => {
          "use strict";
          Object.defineProperty(e2, "__esModule", { value: true }), e2.createControlChanges = void 0;
          var n = r2(543);
          e2.createControlChanges = function() {
            return new Proxy({}, { get: function(t3, e3) {
              return t3[e3] ? t3[e3] : n.controlChangeIds.hasOwnProperty(e3) ? t3[n.controlChangeIds[e3]] : void 0;
            }, set: function(t3, e3, r3) {
              return n.controlChangeIds.hasOwnProperty(e3) ? t3[n.controlChangeIds[e3]] = r3 : t3[e3] = r3, true;
            } });
          };
        }, 54: function(t2, e2, r2) {
          "use strict";
          var n = this && this.__spreadArray || function(t3, e3, r3) {
            if (r3 || 2 === arguments.length) for (var n2, i2 = 0, a2 = e3.length; i2 < a2; i2++) !n2 && i2 in e3 || (n2 || (n2 = Array.prototype.slice.call(e3, 0, i2)), n2[i2] = e3[i2]);
            return t3.concat(n2 || Array.prototype.slice.call(e3));
          };
          Object.defineProperty(e2, "__esModule", { value: true }), e2.encode = void 0;
          var i = r2(289), a = r2(535), o = r2(507);
          function s(t3, e3) {
            return { absoluteTime: t3.ticks, channel: e3, controllerType: t3.number, deltaTime: 0, type: "controller", value: Math.floor(127 * t3.value) };
          }
          function c(t3) {
            return { absoluteTime: 0, channel: t3.channel, deltaTime: 0, programNumber: t3.instrument.number, type: "programChange" };
          }
          e2.encode = function(t3) {
            var e3 = { header: { format: 1, numTracks: t3.tracks.length + 1, ticksPerBeat: t3.header.ppq }, tracks: n([n(n(n(n([{ absoluteTime: 0, deltaTime: 0, meta: true, text: t3.header.name, type: "trackName" }], t3.header.keySignatures.map((function(t4) {
              return (function(t5) {
                var e4 = a.keySignatureKeys.indexOf(t5.key);
                return { absoluteTime: t5.ticks, deltaTime: 0, key: e4 + 7, meta: true, scale: "major" === t5.scale ? 0 : 1, type: "keySignature" };
              })(t4);
            })), true), t3.header.meta.map((function(t4) {
              return { absoluteTime: (e4 = t4).ticks, deltaTime: 0, meta: true, text: e4.text, type: e4.type };
              var e4;
            })), true), t3.header.tempos.map((function(t4) {
              return (function(t5) {
                return { absoluteTime: t5.ticks, deltaTime: 0, meta: true, microsecondsPerBeat: Math.floor(6e7 / t5.bpm), type: "setTempo" };
              })(t4);
            })), true), t3.header.timeSignatures.map((function(t4) {
              return (function(t5) {
                return { absoluteTime: t5.ticks, deltaTime: 0, denominator: t5.timeSignature[1], meta: true, metronome: 24, numerator: t5.timeSignature[0], thirtyseconds: 8, type: "timeSignature" };
              })(t4);
            })), true)], t3.tracks.map((function(t4) {
              return n(n(n([(e4 = t4.name, { absoluteTime: 0, deltaTime: 0, meta: true, text: e4, type: "trackName" }), c(t4)], (function(t5) {
                return (0, o.flatten)(t5.notes.map((function(e5) {
                  return (function(t6, e6) {
                    return [{ absoluteTime: t6.ticks, channel: e6, deltaTime: 0, noteNumber: t6.midi, type: "noteOn", velocity: Math.floor(127 * t6.velocity) }, { absoluteTime: t6.ticks + t6.durationTicks, channel: e6, deltaTime: 0, noteNumber: t6.midi, type: "noteOff", velocity: Math.floor(127 * t6.noteOffVelocity) }];
                  })(e5, t5.channel);
                })));
              })(t4), true), (function(t5) {
                for (var e5 = [], r3 = 0; r3 < 127; r3++) t5.controlChanges.hasOwnProperty(r3) && t5.controlChanges[r3].forEach((function(r4) {
                  e5.push(s(r4, t5.channel));
                }));
                return e5;
              })(t4), true), (function(t5) {
                var e5 = [];
                return t5.pitchBends.forEach((function(r3) {
                  e5.push((function(t6, e6) {
                    return { absoluteTime: t6.ticks, channel: e6, deltaTime: 0, type: "pitchBend", value: t6.value };
                  })(r3, t5.channel));
                })), e5;
              })(t4), true);
              var e4;
            })), true) };
            return e3.tracks = e3.tracks.map((function(t4) {
              t4 = t4.sort((function(t5, e5) {
                return t5.absoluteTime - e5.absoluteTime;
              }));
              var e4 = 0;
              return t4.forEach((function(t5) {
                t5.deltaTime = t5.absoluteTime - e4, e4 = t5.absoluteTime, delete t5.absoluteTime;
              })), t4.push({ deltaTime: 0, meta: true, type: "endOfTrack" }), t4;
            })), new Uint8Array((0, i.writeMidi)(e3));
          };
        }, 535: (t2, e2, r2) => {
          "use strict";
          Object.defineProperty(e2, "__esModule", { value: true }), e2.Header = e2.keySignatureKeys = void 0;
          var n = r2(805), i = /* @__PURE__ */ new WeakMap();
          e2.keySignatureKeys = ["Cb", "Gb", "Db", "Ab", "Eb", "Bb", "F", "C", "G", "D", "A", "E", "B", "F#", "C#"];
          var a = (function() {
            function t3(t4) {
              var r3 = this;
              if (this.tempos = [], this.timeSignatures = [], this.keySignatures = [], this.meta = [], this.name = "", i.set(this, 480), t4) {
                i.set(this, t4.header.ticksPerBeat), t4.tracks.forEach((function(t5) {
                  t5.forEach((function(t6) {
                    t6.meta && ("timeSignature" === t6.type ? r3.timeSignatures.push({ ticks: t6.absoluteTime, timeSignature: [t6.numerator, t6.denominator] }) : "setTempo" === t6.type ? r3.tempos.push({ bpm: 6e7 / t6.microsecondsPerBeat, ticks: t6.absoluteTime }) : "keySignature" === t6.type && r3.keySignatures.push({ key: e2.keySignatureKeys[t6.key + 7], scale: 0 === t6.scale ? "major" : "minor", ticks: t6.absoluteTime }));
                  }));
                }));
                var n2 = 0;
                t4.tracks[0].forEach((function(t5) {
                  n2 += t5.deltaTime, t5.meta && ("trackName" === t5.type ? r3.name = t5.text : "text" !== t5.type && "cuePoint" !== t5.type && "marker" !== t5.type && "lyrics" !== t5.type || r3.meta.push({ text: t5.text, ticks: n2, type: t5.type }));
                })), this.update();
              }
            }
            return t3.prototype.update = function() {
              var t4 = this, e3 = 0, r3 = 0;
              this.tempos.sort((function(t5, e4) {
                return t5.ticks - e4.ticks;
              })), this.tempos.forEach((function(n2, i2) {
                var a2 = i2 > 0 ? t4.tempos[i2 - 1].bpm : t4.tempos[0].bpm, o = n2.ticks / t4.ppq - r3, s = 60 / a2 * o;
                n2.time = s + e3, e3 = n2.time, r3 += o;
              })), this.timeSignatures.sort((function(t5, e4) {
                return t5.ticks - e4.ticks;
              })), this.timeSignatures.forEach((function(e4, r4) {
                var n2 = r4 > 0 ? t4.timeSignatures[r4 - 1] : t4.timeSignatures[0], i2 = (e4.ticks - n2.ticks) / t4.ppq / n2.timeSignature[0] / (n2.timeSignature[1] / 4);
                n2.measures = n2.measures || 0, e4.measures = i2 + n2.measures;
              }));
            }, t3.prototype.ticksToSeconds = function(t4) {
              var e3 = (0, n.search)(this.tempos, t4);
              if (-1 !== e3) {
                var r3 = this.tempos[e3], i2 = r3.time, a2 = (t4 - r3.ticks) / this.ppq;
                return i2 + 60 / r3.bpm * a2;
              }
              return t4 / this.ppq * 0.5;
            }, t3.prototype.ticksToMeasures = function(t4) {
              var e3 = (0, n.search)(this.timeSignatures, t4);
              if (-1 !== e3) {
                var r3 = this.timeSignatures[e3], i2 = (t4 - r3.ticks) / this.ppq;
                return r3.measures + i2 / (r3.timeSignature[0] / r3.timeSignature[1]) / 4;
              }
              return t4 / this.ppq / 4;
            }, Object.defineProperty(t3.prototype, "ppq", { get: function() {
              return i.get(this);
            }, enumerable: false, configurable: true }), t3.prototype.secondsToTicks = function(t4) {
              var e3 = (0, n.search)(this.tempos, t4, "time");
              if (-1 !== e3) {
                var r3 = this.tempos[e3], i2 = (t4 - r3.time) / (60 / r3.bpm);
                return Math.round(r3.ticks + i2 * this.ppq);
              }
              var a2 = t4 / 0.5;
              return Math.round(a2 * this.ppq);
            }, t3.prototype.toJSON = function() {
              return { keySignatures: this.keySignatures, meta: this.meta, name: this.name, ppq: this.ppq, tempos: this.tempos.map((function(t4) {
                return { bpm: t4.bpm, ticks: t4.ticks };
              })), timeSignatures: this.timeSignatures };
            }, t3.prototype.fromJSON = function(t4) {
              this.name = t4.name, this.tempos = t4.tempos.map((function(t5) {
                return Object.assign({}, t5);
              })), this.timeSignatures = t4.timeSignatures.map((function(t5) {
                return Object.assign({}, t5);
              })), this.keySignatures = t4.keySignatures.map((function(t5) {
                return Object.assign({}, t5);
              })), this.meta = t4.meta.map((function(t5) {
                return Object.assign({}, t5);
              })), i.set(this, t4.ppq), this.update();
            }, t3.prototype.setTempo = function(t4) {
              this.tempos = [{ bpm: t4, ticks: 0 }], this.update();
            }, t3;
          })();
          e2.Header = a;
        }, 362: (t2, e2, r2) => {
          "use strict";
          Object.defineProperty(e2, "__esModule", { value: true }), e2.Instrument = void 0;
          var n = r2(438), i = /* @__PURE__ */ new WeakMap(), a = (function() {
            function t3(t4, e3) {
              if (this.number = 0, i.set(this, e3), this.number = 0, t4) {
                var r3 = t4.find((function(t5) {
                  return "programChange" === t5.type;
                }));
                r3 && (this.number = r3.programNumber);
              }
            }
            return Object.defineProperty(t3.prototype, "name", { get: function() {
              return this.percussion ? n.DrumKitByPatchID[this.number] : n.instrumentByPatchID[this.number];
            }, set: function(t4) {
              var e3 = n.instrumentByPatchID.indexOf(t4);
              -1 !== e3 && (this.number = e3);
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "family", { get: function() {
              return this.percussion ? "drums" : n.InstrumentFamilyByID[Math.floor(this.number / 8)];
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "percussion", { get: function() {
              return 9 === i.get(this).channel;
            }, enumerable: false, configurable: true }), t3.prototype.toJSON = function() {
              return { family: this.family, number: this.number, name: this.name };
            }, t3.prototype.fromJSON = function(t4) {
              this.number = t4.number;
            }, t3;
          })();
          e2.Instrument = a;
        }, 438: (t2, e2) => {
          "use strict";
          Object.defineProperty(e2, "__esModule", { value: true }), e2.DrumKitByPatchID = e2.InstrumentFamilyByID = e2.instrumentByPatchID = void 0, e2.instrumentByPatchID = ["acoustic grand piano", "bright acoustic piano", "electric grand piano", "honky-tonk piano", "electric piano 1", "electric piano 2", "harpsichord", "clavi", "celesta", "glockenspiel", "music box", "vibraphone", "marimba", "xylophone", "tubular bells", "dulcimer", "drawbar organ", "percussive organ", "rock organ", "church organ", "reed organ", "accordion", "harmonica", "tango accordion", "acoustic guitar (nylon)", "acoustic guitar (steel)", "electric guitar (jazz)", "electric guitar (clean)", "electric guitar (muted)", "overdriven guitar", "distortion guitar", "guitar harmonics", "acoustic bass", "electric bass (finger)", "electric bass (pick)", "fretless bass", "slap bass 1", "slap bass 2", "synth bass 1", "synth bass 2", "violin", "viola", "cello", "contrabass", "tremolo strings", "pizzicato strings", "orchestral harp", "timpani", "string ensemble 1", "string ensemble 2", "synthstrings 1", "synthstrings 2", "choir aahs", "voice oohs", "synth voice", "orchestra hit", "trumpet", "trombone", "tuba", "muted trumpet", "french horn", "brass section", "synthbrass 1", "synthbrass 2", "soprano sax", "alto sax", "tenor sax", "baritone sax", "oboe", "english horn", "bassoon", "clarinet", "piccolo", "flute", "recorder", "pan flute", "blown bottle", "shakuhachi", "whistle", "ocarina", "lead 1 (square)", "lead 2 (sawtooth)", "lead 3 (calliope)", "lead 4 (chiff)", "lead 5 (charang)", "lead 6 (voice)", "lead 7 (fifths)", "lead 8 (bass + lead)", "pad 1 (new age)", "pad 2 (warm)", "pad 3 (polysynth)", "pad 4 (choir)", "pad 5 (bowed)", "pad 6 (metallic)", "pad 7 (halo)", "pad 8 (sweep)", "fx 1 (rain)", "fx 2 (soundtrack)", "fx 3 (crystal)", "fx 4 (atmosphere)", "fx 5 (brightness)", "fx 6 (goblins)", "fx 7 (echoes)", "fx 8 (sci-fi)", "sitar", "banjo", "shamisen", "koto", "kalimba", "bag pipe", "fiddle", "shanai", "tinkle bell", "agogo", "steel drums", "woodblock", "taiko drum", "melodic tom", "synth drum", "reverse cymbal", "guitar fret noise", "breath noise", "seashore", "bird tweet", "telephone ring", "helicopter", "applause", "gunshot"], e2.InstrumentFamilyByID = ["piano", "chromatic percussion", "organ", "guitar", "bass", "strings", "ensemble", "brass", "reed", "pipe", "synth lead", "synth pad", "synth effects", "world", "percussive", "sound effects"], e2.DrumKitByPatchID = { 0: "standard kit", 8: "room kit", 16: "power kit", 24: "electronic kit", 25: "tr-808 kit", 32: "jazz kit", 40: "brush kit", 48: "orchestra kit", 56: "sound fx kit" };
        }, 233: function(t2, e2, r2) {
          "use strict";
          var n = this && this.__awaiter || function(t3, e3, r3, n2) {
            return new (r3 || (r3 = Promise))((function(i2, a2) {
              function o2(t4) {
                try {
                  c2(n2.next(t4));
                } catch (t5) {
                  a2(t5);
                }
              }
              function s2(t4) {
                try {
                  c2(n2.throw(t4));
                } catch (t5) {
                  a2(t5);
                }
              }
              function c2(t4) {
                var e4;
                t4.done ? i2(t4.value) : (e4 = t4.value, e4 instanceof r3 ? e4 : new r3((function(t5) {
                  t5(e4);
                }))).then(o2, s2);
              }
              c2((n2 = n2.apply(t3, e3 || [])).next());
            }));
          }, i = this && this.__generator || function(t3, e3) {
            var r3, n2, i2, a2, o2 = { label: 0, sent: function() {
              if (1 & i2[0]) throw i2[1];
              return i2[1];
            }, trys: [], ops: [] };
            return a2 = { next: s2(0), throw: s2(1), return: s2(2) }, "function" == typeof Symbol && (a2[Symbol.iterator] = function() {
              return this;
            }), a2;
            function s2(a3) {
              return function(s3) {
                return (function(a4) {
                  if (r3) throw new TypeError("Generator is already executing.");
                  for (; o2; ) try {
                    if (r3 = 1, n2 && (i2 = 2 & a4[0] ? n2.return : a4[0] ? n2.throw || ((i2 = n2.return) && i2.call(n2), 0) : n2.next) && !(i2 = i2.call(n2, a4[1])).done) return i2;
                    switch (n2 = 0, i2 && (a4 = [2 & a4[0], i2.value]), a4[0]) {
                      case 0:
                      case 1:
                        i2 = a4;
                        break;
                      case 4:
                        return o2.label++, { value: a4[1], done: false };
                      case 5:
                        o2.label++, n2 = a4[1], a4 = [0];
                        continue;
                      case 7:
                        a4 = o2.ops.pop(), o2.trys.pop();
                        continue;
                      default:
                        if (!((i2 = (i2 = o2.trys).length > 0 && i2[i2.length - 1]) || 6 !== a4[0] && 2 !== a4[0])) {
                          o2 = 0;
                          continue;
                        }
                        if (3 === a4[0] && (!i2 || a4[1] > i2[0] && a4[1] < i2[3])) {
                          o2.label = a4[1];
                          break;
                        }
                        if (6 === a4[0] && o2.label < i2[1]) {
                          o2.label = i2[1], i2 = a4;
                          break;
                        }
                        if (i2 && o2.label < i2[2]) {
                          o2.label = i2[2], o2.ops.push(a4);
                          break;
                        }
                        i2[2] && o2.ops.pop(), o2.trys.pop();
                        continue;
                    }
                    a4 = e3.call(t3, o2);
                  } catch (t4) {
                    a4 = [6, t4], n2 = 0;
                  } finally {
                    r3 = i2 = 0;
                  }
                  if (5 & a4[0]) throw a4[1];
                  return { value: a4[0] ? a4[1] : void 0, done: true };
                })([a3, s3]);
              };
            }
          };
          Object.defineProperty(e2, "__esModule", { value: true }), e2.Header = e2.Track = e2.Midi = void 0;
          var a = r2(289), o = r2(535), s = r2(334), c = r2(54), u = (function() {
            function t3(t4) {
              var e3 = this, r3 = null;
              if (t4) {
                var n2 = t4 instanceof ArrayBuffer ? new Uint8Array(t4) : t4;
                (r3 = (0, a.parseMidi)(n2)).tracks.forEach((function(t5) {
                  var e4 = 0;
                  t5.forEach((function(t6) {
                    e4 += t6.deltaTime, t6.absoluteTime = e4;
                  }));
                })), r3.tracks = (function(t5) {
                  for (var e4 = [], r4 = 0; r4 < t5.length; r4++) for (var n3 = e4.length, i2 = /* @__PURE__ */ new Map(), a2 = Array(16).fill(0), o2 = 0, s2 = t5[r4]; o2 < s2.length; o2++) {
                    var c2 = s2[o2], u2 = n3, h2 = c2.channel;
                    if (void 0 !== h2) {
                      "programChange" === c2.type && (a2[h2] = c2.programNumber);
                      var f2 = a2[h2], p = "".concat(f2, " ").concat(h2);
                      i2.has(p) ? u2 = i2.get(p) : (u2 = n3 + i2.size, i2.set(p, u2));
                    }
                    e4[u2] || e4.push([]), e4[u2].push(c2);
                  }
                  return e4;
                })(r3.tracks);
              }
              this.header = new o.Header(r3), this.tracks = [], t4 && (this.tracks = r3.tracks.map((function(t5) {
                return new s.Track(t5, e3.header);
              })), 1 === r3.header.format && 0 === this.tracks[0].duration && this.tracks.shift());
            }
            return t3.fromUrl = function(e3) {
              return n(this, void 0, void 0, (function() {
                var r3;
                return i(this, (function(n2) {
                  switch (n2.label) {
                    case 0:
                      return [4, fetch(e3)];
                    case 1:
                      return (r3 = n2.sent()).ok ? [4, r3.arrayBuffer()] : [3, 3];
                    case 2:
                      return [2, new t3(n2.sent())];
                    case 3:
                      throw new Error("Could not load '".concat(e3, "'"));
                  }
                }));
              }));
            }, Object.defineProperty(t3.prototype, "name", { get: function() {
              return this.header.name;
            }, set: function(t4) {
              this.header.name = t4;
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "duration", { get: function() {
              var t4 = this.tracks.map((function(t5) {
                return t5.duration;
              }));
              return Math.max.apply(Math, t4);
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "durationTicks", { get: function() {
              var t4 = this.tracks.map((function(t5) {
                return t5.durationTicks;
              }));
              return Math.max.apply(Math, t4);
            }, enumerable: false, configurable: true }), t3.prototype.addTrack = function() {
              var t4 = new s.Track(void 0, this.header);
              return this.tracks.push(t4), t4;
            }, t3.prototype.toArray = function() {
              return (0, c.encode)(this);
            }, t3.prototype.toJSON = function() {
              return { header: this.header.toJSON(), tracks: this.tracks.map((function(t4) {
                return t4.toJSON();
              })) };
            }, t3.prototype.fromJSON = function(t4) {
              var e3 = this;
              this.header = new o.Header(), this.header.fromJSON(t4.header), this.tracks = t4.tracks.map((function(t5) {
                var r3 = new s.Track(void 0, e3.header);
                return r3.fromJSON(t5), r3;
              }));
            }, t3.prototype.clone = function() {
              var e3 = new t3();
              return e3.fromJSON(this.toJSON()), e3;
            }, t3;
          })();
          e2.Midi = u;
          var h = r2(334);
          Object.defineProperty(e2, "Track", { enumerable: true, get: function() {
            return h.Track;
          } });
          var f = r2(535);
          Object.defineProperty(e2, "Header", { enumerable: true, get: function() {
            return f.Header;
          } });
        }, 518: (t2, e2) => {
          "use strict";
          function r2(t3) {
            return ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"][t3 % 12];
          }
          Object.defineProperty(e2, "__esModule", { value: true }), e2.Note = void 0;
          var n, i, a = (n = /^([a-g]{1}(?:b|#|x|bb)?)(-?[0-9]+)/i, i = { cbb: -2, cb: -1, c: 0, "c#": 1, cx: 2, dbb: 0, db: 1, d: 2, "d#": 3, dx: 4, ebb: 2, eb: 3, e: 4, "e#": 5, ex: 6, fbb: 3, fb: 4, f: 5, "f#": 6, fx: 7, gbb: 5, gb: 6, g: 7, "g#": 8, gx: 9, abb: 7, ab: 8, a: 9, "a#": 10, ax: 11, bbb: 9, bb: 10, b: 11, "b#": 12, bx: 13 }, function(t3) {
            var e3 = n.exec(t3), r3 = e3[1], a2 = e3[2];
            return i[r3.toLowerCase()] + 12 * (parseInt(a2, 10) + 1);
          }), o = /* @__PURE__ */ new WeakMap(), s = (function() {
            function t3(t4, e3, r3) {
              o.set(this, r3), this.midi = t4.midi, this.velocity = t4.velocity, this.noteOffVelocity = e3.velocity, this.ticks = t4.ticks, this.durationTicks = e3.ticks - t4.ticks;
            }
            return Object.defineProperty(t3.prototype, "name", { get: function() {
              return t4 = this.midi, e3 = Math.floor(t4 / 12) - 1, r2(t4) + e3.toString();
              var t4, e3;
            }, set: function(t4) {
              this.midi = a(t4);
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "octave", { get: function() {
              return Math.floor(this.midi / 12) - 1;
            }, set: function(t4) {
              var e3 = t4 - this.octave;
              this.midi += 12 * e3;
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "pitch", { get: function() {
              return r2(this.midi);
            }, set: function(t4) {
              this.midi = 12 * (this.octave + 1) + ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"].indexOf(t4);
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "duration", { get: function() {
              var t4 = o.get(this);
              return t4.ticksToSeconds(this.ticks + this.durationTicks) - t4.ticksToSeconds(this.ticks);
            }, set: function(t4) {
              var e3 = o.get(this).secondsToTicks(this.time + t4);
              this.durationTicks = e3 - this.ticks;
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "time", { get: function() {
              return o.get(this).ticksToSeconds(this.ticks);
            }, set: function(t4) {
              var e3 = o.get(this);
              this.ticks = e3.secondsToTicks(t4);
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "bars", { get: function() {
              return o.get(this).ticksToMeasures(this.ticks);
            }, enumerable: false, configurable: true }), t3.prototype.toJSON = function() {
              return { duration: this.duration, durationTicks: this.durationTicks, midi: this.midi, name: this.name, ticks: this.ticks, time: this.time, velocity: this.velocity };
            }, t3;
          })();
          e2.Note = s;
        }, 882: (t2, e2) => {
          "use strict";
          Object.defineProperty(e2, "__esModule", { value: true }), e2.PitchBend = void 0;
          var r2 = /* @__PURE__ */ new WeakMap(), n = (function() {
            function t3(t4, e3) {
              r2.set(this, e3), this.ticks = t4.absoluteTime, this.value = t4.value;
            }
            return Object.defineProperty(t3.prototype, "time", { get: function() {
              return r2.get(this).ticksToSeconds(this.ticks);
            }, set: function(t4) {
              var e3 = r2.get(this);
              this.ticks = e3.secondsToTicks(t4);
            }, enumerable: false, configurable: true }), t3.prototype.toJSON = function() {
              return { ticks: this.ticks, time: this.time, value: this.value };
            }, t3;
          })();
          e2.PitchBend = n;
        }, 334: (t2, e2, r2) => {
          "use strict";
          Object.defineProperty(e2, "__esModule", { value: true }), e2.Track = void 0;
          var n = r2(805), i = r2(543), a = r2(906), o = r2(882), s = r2(362), c = r2(518), u = /* @__PURE__ */ new WeakMap(), h = (function() {
            function t3(t4, e3) {
              var r3 = this;
              if (this.name = "", this.notes = [], this.controlChanges = (0, a.createControlChanges)(), this.pitchBends = [], u.set(this, e3), t4) {
                var n2 = t4.find((function(t5) {
                  return "trackName" === t5.type;
                }));
                this.name = n2 ? n2.text : "";
              }
              if (this.instrument = new s.Instrument(t4, this), this.channel = 0, t4) {
                for (var i2 = t4.filter((function(t5) {
                  return "noteOn" === t5.type;
                })), o2 = t4.filter((function(t5) {
                  return "noteOff" === t5.type;
                })), c2 = function() {
                  var t5 = i2.shift();
                  h2.channel = t5.channel;
                  var e4 = o2.findIndex((function(e5) {
                    return e5.noteNumber === t5.noteNumber && e5.absoluteTime >= t5.absoluteTime;
                  }));
                  if (-1 !== e4) {
                    var r4 = o2.splice(e4, 1)[0];
                    h2.addNote({ durationTicks: r4.absoluteTime - t5.absoluteTime, midi: t5.noteNumber, noteOffVelocity: r4.velocity / 127, ticks: t5.absoluteTime, velocity: t5.velocity / 127 });
                  }
                }, h2 = this; i2.length; ) c2();
                t4.filter((function(t5) {
                  return "controller" === t5.type;
                })).forEach((function(t5) {
                  r3.addCC({ number: t5.controllerType, ticks: t5.absoluteTime, value: t5.value / 127 });
                })), t4.filter((function(t5) {
                  return "pitchBend" === t5.type;
                })).forEach((function(t5) {
                  r3.addPitchBend({ ticks: t5.absoluteTime, value: t5.value / Math.pow(2, 13) });
                }));
                var f = t4.find((function(t5) {
                  return "endOfTrack" === t5.type;
                }));
                this.endOfTrackTicks = void 0 !== f ? f.absoluteTime : void 0;
              }
            }
            return t3.prototype.addNote = function(t4) {
              var e3 = u.get(this), r3 = new c.Note({ midi: 0, ticks: 0, velocity: 1 }, { ticks: 0, velocity: 0 }, e3);
              return Object.assign(r3, t4), (0, n.insert)(this.notes, r3, "ticks"), this;
            }, t3.prototype.addCC = function(t4) {
              var e3 = u.get(this), r3 = new i.ControlChange({ controllerType: t4.number }, e3);
              return delete t4.number, Object.assign(r3, t4), Array.isArray(this.controlChanges[r3.number]) || (this.controlChanges[r3.number] = []), (0, n.insert)(this.controlChanges[r3.number], r3, "ticks"), this;
            }, t3.prototype.addPitchBend = function(t4) {
              var e3 = u.get(this), r3 = new o.PitchBend({}, e3);
              return Object.assign(r3, t4), (0, n.insert)(this.pitchBends, r3, "ticks"), this;
            }, Object.defineProperty(t3.prototype, "duration", { get: function() {
              if (!this.notes.length) return 0;
              for (var t4 = this.notes[this.notes.length - 1].time + this.notes[this.notes.length - 1].duration, e3 = 0; e3 < this.notes.length - 1; e3++) {
                var r3 = this.notes[e3].time + this.notes[e3].duration;
                t4 < r3 && (t4 = r3);
              }
              return t4;
            }, enumerable: false, configurable: true }), Object.defineProperty(t3.prototype, "durationTicks", { get: function() {
              if (!this.notes.length) return 0;
              for (var t4 = this.notes[this.notes.length - 1].ticks + this.notes[this.notes.length - 1].durationTicks, e3 = 0; e3 < this.notes.length - 1; e3++) {
                var r3 = this.notes[e3].ticks + this.notes[e3].durationTicks;
                t4 < r3 && (t4 = r3);
              }
              return t4;
            }, enumerable: false, configurable: true }), t3.prototype.fromJSON = function(t4) {
              var e3 = this;
              for (var r3 in this.name = t4.name, this.channel = t4.channel, this.instrument = new s.Instrument(void 0, this), this.instrument.fromJSON(t4.instrument), void 0 !== t4.endOfTrackTicks && (this.endOfTrackTicks = t4.endOfTrackTicks), t4.controlChanges) t4.controlChanges[r3] && t4.controlChanges[r3].forEach((function(t5) {
                e3.addCC({ number: t5.number, ticks: t5.ticks, value: t5.value });
              }));
              t4.notes.forEach((function(t5) {
                e3.addNote({ durationTicks: t5.durationTicks, midi: t5.midi, ticks: t5.ticks, velocity: t5.velocity });
              }));
            }, t3.prototype.toJSON = function() {
              for (var t4 = {}, e3 = 0; e3 < 127; e3++) this.controlChanges.hasOwnProperty(e3) && (t4[e3] = this.controlChanges[e3].map((function(t5) {
                return t5.toJSON();
              })));
              var r3 = { channel: this.channel, controlChanges: t4, pitchBends: this.pitchBends.map((function(t5) {
                return t5.toJSON();
              })), instrument: this.instrument.toJSON(), name: this.name, notes: this.notes.map((function(t5) {
                return t5.toJSON();
              })) };
              return void 0 !== this.endOfTrackTicks && (r3.endOfTrackTicks = this.endOfTrackTicks), r3;
            }, t3;
          })();
          e2.Track = h;
        } }, e = {};
        function r(n) {
          var i = e[n];
          if (void 0 !== i) return i.exports;
          var a = e[n] = { exports: {} };
          return t[n].call(a.exports, a, a.exports, r), a.exports;
        }
        return r.d = (t2, e2) => {
          for (var n in e2) r.o(e2, n) && !r.o(t2, n) && Object.defineProperty(t2, n, { enumerable: true, get: e2[n] });
        }, r.o = (t2, e2) => Object.prototype.hasOwnProperty.call(t2, e2), r.r = (t2) => {
          "undefined" != typeof Symbol && Symbol.toStringTag && Object.defineProperty(t2, Symbol.toStringTag, { value: "Module" }), Object.defineProperty(t2, "__esModule", { value: true });
        }, r(233);
      })();
    }));
  }
});

// node_modules/midi-file/lib/midi-parser.js
var require_midi_parser = __commonJS({
  "node_modules/midi-file/lib/midi-parser.js"(exports2, module2) {
    function parseMidi2(data) {
      var p = new Parser(data);
      var headerChunk = p.readChunk();
      if (headerChunk.id != "MThd")
        throw "Bad MIDI file.  Expected 'MHdr', got: '" + headerChunk.id + "'";
      var header = parseHeader(headerChunk.data);
      var tracks = [];
      for (var i = 0; !p.eof() && i < header.numTracks; i++) {
        var trackChunk = p.readChunk();
        if (trackChunk.id != "MTrk")
          throw "Bad MIDI file.  Expected 'MTrk', got: '" + trackChunk.id + "'";
        var track = parseTrack(trackChunk.data);
        tracks.push(track);
      }
      return {
        header,
        tracks
      };
    }
    function parseHeader(data) {
      var p = new Parser(data);
      var format = p.readUInt16();
      var numTracks = p.readUInt16();
      var result = {
        format,
        numTracks
      };
      var timeDivision = p.readUInt16();
      if (timeDivision & 32768) {
        result.framesPerSecond = 256 - (timeDivision >> 8);
        result.ticksPerFrame = timeDivision & 255;
      } else {
        result.ticksPerBeat = timeDivision;
      }
      return result;
    }
    function parseTrack(data) {
      var p = new Parser(data);
      var events = [];
      while (!p.eof()) {
        var event = readEvent();
        events.push(event);
      }
      return events;
      var lastEventTypeByte = null;
      function readEvent() {
        var event2 = {};
        event2.deltaTime = p.readVarInt();
        var eventTypeByte = p.readUInt8();
        if ((eventTypeByte & 240) === 240) {
          if (eventTypeByte === 255) {
            event2.meta = true;
            var metatypeByte = p.readUInt8();
            var length = p.readVarInt();
            switch (metatypeByte) {
              case 0:
                event2.type = "sequenceNumber";
                if (length !== 2) throw "Expected length for sequenceNumber event is 2, got " + length;
                event2.number = p.readUInt16();
                return event2;
              case 1:
                event2.type = "text";
                event2.text = p.readString(length);
                return event2;
              case 2:
                event2.type = "copyrightNotice";
                event2.text = p.readString(length);
                return event2;
              case 3:
                event2.type = "trackName";
                event2.text = p.readString(length);
                return event2;
              case 4:
                event2.type = "instrumentName";
                event2.text = p.readString(length);
                return event2;
              case 5:
                event2.type = "lyrics";
                event2.text = p.readString(length);
                return event2;
              case 6:
                event2.type = "marker";
                event2.text = p.readString(length);
                return event2;
              case 7:
                event2.type = "cuePoint";
                event2.text = p.readString(length);
                return event2;
              case 32:
                event2.type = "channelPrefix";
                if (length != 1) throw "Expected length for channelPrefix event is 1, got " + length;
                event2.channel = p.readUInt8();
                return event2;
              case 33:
                event2.type = "portPrefix";
                if (length != 1) throw "Expected length for portPrefix event is 1, got " + length;
                event2.port = p.readUInt8();
                return event2;
              case 47:
                event2.type = "endOfTrack";
                if (length != 0) throw "Expected length for endOfTrack event is 0, got " + length;
                return event2;
              case 81:
                event2.type = "setTempo";
                if (length != 3) throw "Expected length for setTempo event is 3, got " + length;
                event2.microsecondsPerBeat = p.readUInt24();
                return event2;
              case 84:
                event2.type = "smpteOffset";
                if (length != 5) throw "Expected length for smpteOffset event is 5, got " + length;
                var hourByte = p.readUInt8();
                var FRAME_RATES = { 0: 24, 32: 25, 64: 29, 96: 30 };
                event2.frameRate = FRAME_RATES[hourByte & 96];
                event2.hour = hourByte & 31;
                event2.min = p.readUInt8();
                event2.sec = p.readUInt8();
                event2.frame = p.readUInt8();
                event2.subFrame = p.readUInt8();
                return event2;
              case 88:
                event2.type = "timeSignature";
                if (length != 2 && length != 4) throw "Expected length for timeSignature event is 4 or 2, got " + length;
                event2.numerator = p.readUInt8();
                event2.denominator = 1 << p.readUInt8();
                if (length === 4) {
                  event2.metronome = p.readUInt8();
                  event2.thirtyseconds = p.readUInt8();
                } else {
                  event2.metronome = 36;
                  event2.thirtyseconds = 8;
                }
                return event2;
              case 89:
                event2.type = "keySignature";
                if (length != 2) throw "Expected length for keySignature event is 2, got " + length;
                event2.key = p.readInt8();
                event2.scale = p.readUInt8();
                return event2;
              case 127:
                event2.type = "sequencerSpecific";
                event2.data = p.readBytes(length);
                return event2;
              default:
                event2.type = "unknownMeta";
                event2.data = p.readBytes(length);
                event2.metatypeByte = metatypeByte;
                return event2;
            }
          } else if (eventTypeByte == 240) {
            event2.type = "sysEx";
            var length = p.readVarInt();
            event2.data = p.readBytes(length);
            return event2;
          } else if (eventTypeByte == 247) {
            event2.type = "endSysEx";
            var length = p.readVarInt();
            event2.data = p.readBytes(length);
            return event2;
          } else {
            throw "Unrecognised MIDI event type byte: " + eventTypeByte;
          }
        } else {
          var param1;
          if ((eventTypeByte & 128) === 0) {
            if (lastEventTypeByte === null)
              throw "Running status byte encountered before status byte";
            param1 = eventTypeByte;
            eventTypeByte = lastEventTypeByte;
            event2.running = true;
          } else {
            param1 = p.readUInt8();
            lastEventTypeByte = eventTypeByte;
          }
          var eventType = eventTypeByte >> 4;
          event2.channel = eventTypeByte & 15;
          switch (eventType) {
            case 8:
              event2.type = "noteOff";
              event2.noteNumber = param1;
              event2.velocity = p.readUInt8();
              return event2;
            case 9:
              var velocity = p.readUInt8();
              event2.type = velocity === 0 ? "noteOff" : "noteOn";
              event2.noteNumber = param1;
              event2.velocity = velocity;
              if (velocity === 0) event2.byte9 = true;
              return event2;
            case 10:
              event2.type = "noteAftertouch";
              event2.noteNumber = param1;
              event2.amount = p.readUInt8();
              return event2;
            case 11:
              event2.type = "controller";
              event2.controllerType = param1;
              event2.value = p.readUInt8();
              return event2;
            case 12:
              event2.type = "programChange";
              event2.programNumber = param1;
              return event2;
            case 13:
              event2.type = "channelAftertouch";
              event2.amount = param1;
              return event2;
            case 14:
              event2.type = "pitchBend";
              event2.value = param1 + (p.readUInt8() << 7) - 8192;
              return event2;
            default:
              throw "Unrecognised MIDI event type: " + eventType;
          }
        }
      }
    }
    function Parser(data) {
      this.buffer = data;
      this.bufferLen = this.buffer.length;
      this.pos = 0;
    }
    Parser.prototype.eof = function() {
      return this.pos >= this.bufferLen;
    };
    Parser.prototype.readUInt8 = function() {
      var result = this.buffer[this.pos];
      this.pos += 1;
      return result;
    };
    Parser.prototype.readInt8 = function() {
      var u = this.readUInt8();
      if (u & 128)
        return u - 256;
      else
        return u;
    };
    Parser.prototype.readUInt16 = function() {
      var b0 = this.readUInt8(), b1 = this.readUInt8();
      return (b0 << 8) + b1;
    };
    Parser.prototype.readInt16 = function() {
      var u = this.readUInt16();
      if (u & 32768)
        return u - 65536;
      else
        return u;
    };
    Parser.prototype.readUInt24 = function() {
      var b0 = this.readUInt8(), b1 = this.readUInt8(), b2 = this.readUInt8();
      return (b0 << 16) + (b1 << 8) + b2;
    };
    Parser.prototype.readInt24 = function() {
      var u = this.readUInt24();
      if (u & 8388608)
        return u - 16777216;
      else
        return u;
    };
    Parser.prototype.readUInt32 = function() {
      var b0 = this.readUInt8(), b1 = this.readUInt8(), b2 = this.readUInt8(), b3 = this.readUInt8();
      return (b0 << 24) + (b1 << 16) + (b2 << 8) + b3;
    };
    Parser.prototype.readBytes = function(len) {
      var bytes = this.buffer.slice(this.pos, this.pos + len);
      this.pos += len;
      return bytes;
    };
    Parser.prototype.readString = function(len) {
      var bytes = this.readBytes(len);
      return String.fromCharCode.apply(null, bytes);
    };
    Parser.prototype.readVarInt = function() {
      var result = 0;
      while (!this.eof()) {
        var b = this.readUInt8();
        if (b & 128) {
          result += b & 127;
          result <<= 7;
        } else {
          return result + b;
        }
      }
      return result;
    };
    Parser.prototype.readChunk = function() {
      var id = this.readString(4);
      var length = this.readUInt32();
      var data = this.readBytes(length);
      return {
        id,
        length,
        data
      };
    };
    module2.exports = parseMidi2;
  }
});

// node_modules/midi-file/lib/midi-writer.js
var require_midi_writer = __commonJS({
  "node_modules/midi-file/lib/midi-writer.js"(exports2, module2) {
    function writeMidi2(data, opts) {
      if (typeof data !== "object")
        throw "Invalid MIDI data";
      opts = opts || {};
      var header = data.header || {};
      var tracks = data.tracks || [];
      var i, len = tracks.length;
      var w = new Writer();
      writeHeader(w, header, len);
      for (i = 0; i < len; i++) {
        writeTrack(w, tracks[i], opts);
      }
      return w.buffer;
    }
    function writeHeader(w, header, numTracks) {
      var format = header.format == null ? 1 : header.format;
      var timeDivision = 128;
      if (header.timeDivision) {
        timeDivision = header.timeDivision;
      } else if (header.ticksPerFrame && header.framesPerSecond) {
        timeDivision = -(header.framesPerSecond & 255) << 8 | header.ticksPerFrame & 255;
      } else if (header.ticksPerBeat) {
        timeDivision = header.ticksPerBeat & 32767;
      }
      var h = new Writer();
      h.writeUInt16(format);
      h.writeUInt16(numTracks);
      h.writeUInt16(timeDivision);
      w.writeChunk("MThd", h.buffer);
    }
    function writeTrack(w, track, opts) {
      var t = new Writer();
      var i, len = track.length;
      var eventTypeByte = null;
      for (i = 0; i < len; i++) {
        if (opts.running === false || !opts.running && !track[i].running) eventTypeByte = null;
        eventTypeByte = writeEvent(t, track[i], eventTypeByte, opts.useByte9ForNoteOff);
      }
      w.writeChunk("MTrk", t.buffer);
    }
    function writeEvent(w, event, lastEventTypeByte, useByte9ForNoteOff) {
      var type = event.type;
      var deltaTime = event.deltaTime;
      var text = event.text || "";
      var data = event.data || [];
      var eventTypeByte = null;
      w.writeVarInt(deltaTime);
      switch (type) {
        // meta events
        case "sequenceNumber":
          w.writeUInt8(255);
          w.writeUInt8(0);
          w.writeVarInt(2);
          w.writeUInt16(event.number);
          break;
        case "text":
          w.writeUInt8(255);
          w.writeUInt8(1);
          w.writeVarInt(text.length);
          w.writeString(text);
          break;
        case "copyrightNotice":
          w.writeUInt8(255);
          w.writeUInt8(2);
          w.writeVarInt(text.length);
          w.writeString(text);
          break;
        case "trackName":
          w.writeUInt8(255);
          w.writeUInt8(3);
          w.writeVarInt(text.length);
          w.writeString(text);
          break;
        case "instrumentName":
          w.writeUInt8(255);
          w.writeUInt8(4);
          w.writeVarInt(text.length);
          w.writeString(text);
          break;
        case "lyrics":
          w.writeUInt8(255);
          w.writeUInt8(5);
          w.writeVarInt(text.length);
          w.writeString(text);
          break;
        case "marker":
          w.writeUInt8(255);
          w.writeUInt8(6);
          w.writeVarInt(text.length);
          w.writeString(text);
          break;
        case "cuePoint":
          w.writeUInt8(255);
          w.writeUInt8(7);
          w.writeVarInt(text.length);
          w.writeString(text);
          break;
        case "channelPrefix":
          w.writeUInt8(255);
          w.writeUInt8(32);
          w.writeVarInt(1);
          w.writeUInt8(event.channel);
          break;
        case "portPrefix":
          w.writeUInt8(255);
          w.writeUInt8(33);
          w.writeVarInt(1);
          w.writeUInt8(event.port);
          break;
        case "endOfTrack":
          w.writeUInt8(255);
          w.writeUInt8(47);
          w.writeVarInt(0);
          break;
        case "setTempo":
          w.writeUInt8(255);
          w.writeUInt8(81);
          w.writeVarInt(3);
          w.writeUInt24(event.microsecondsPerBeat);
          break;
        case "smpteOffset":
          w.writeUInt8(255);
          w.writeUInt8(84);
          w.writeVarInt(5);
          var FRAME_RATES = { 24: 0, 25: 32, 29: 64, 30: 96 };
          var hourByte = event.hour & 31 | FRAME_RATES[event.frameRate];
          w.writeUInt8(hourByte);
          w.writeUInt8(event.min);
          w.writeUInt8(event.sec);
          w.writeUInt8(event.frame);
          w.writeUInt8(event.subFrame);
          break;
        case "timeSignature":
          w.writeUInt8(255);
          w.writeUInt8(88);
          w.writeVarInt(4);
          w.writeUInt8(event.numerator);
          var denominator = Math.floor(Math.log(event.denominator) / Math.LN2) & 255;
          w.writeUInt8(denominator);
          w.writeUInt8(event.metronome);
          w.writeUInt8(event.thirtyseconds || 8);
          break;
        case "keySignature":
          w.writeUInt8(255);
          w.writeUInt8(89);
          w.writeVarInt(2);
          w.writeInt8(event.key);
          w.writeUInt8(event.scale);
          break;
        case "sequencerSpecific":
          w.writeUInt8(255);
          w.writeUInt8(127);
          w.writeVarInt(data.length);
          w.writeBytes(data);
          break;
        case "unknownMeta":
          if (event.metatypeByte != null) {
            w.writeUInt8(255);
            w.writeUInt8(event.metatypeByte);
            w.writeVarInt(data.length);
            w.writeBytes(data);
          }
          break;
        // system-exclusive
        case "sysEx":
          w.writeUInt8(240);
          w.writeVarInt(data.length);
          w.writeBytes(data);
          break;
        case "endSysEx":
          w.writeUInt8(247);
          w.writeVarInt(data.length);
          w.writeBytes(data);
          break;
        // channel events
        case "noteOff":
          var noteByte = useByte9ForNoteOff !== false && event.byte9 || useByte9ForNoteOff && event.velocity == 0 ? 144 : 128;
          eventTypeByte = noteByte | event.channel;
          if (eventTypeByte !== lastEventTypeByte) w.writeUInt8(eventTypeByte);
          w.writeUInt8(event.noteNumber);
          w.writeUInt8(event.velocity);
          break;
        case "noteOn":
          eventTypeByte = 144 | event.channel;
          if (eventTypeByte !== lastEventTypeByte) w.writeUInt8(eventTypeByte);
          w.writeUInt8(event.noteNumber);
          w.writeUInt8(event.velocity);
          break;
        case "noteAftertouch":
          eventTypeByte = 160 | event.channel;
          if (eventTypeByte !== lastEventTypeByte) w.writeUInt8(eventTypeByte);
          w.writeUInt8(event.noteNumber);
          w.writeUInt8(event.amount);
          break;
        case "controller":
          eventTypeByte = 176 | event.channel;
          if (eventTypeByte !== lastEventTypeByte) w.writeUInt8(eventTypeByte);
          w.writeUInt8(event.controllerType);
          w.writeUInt8(event.value);
          break;
        case "programChange":
          eventTypeByte = 192 | event.channel;
          if (eventTypeByte !== lastEventTypeByte) w.writeUInt8(eventTypeByte);
          w.writeUInt8(event.programNumber);
          break;
        case "channelAftertouch":
          eventTypeByte = 208 | event.channel;
          if (eventTypeByte !== lastEventTypeByte) w.writeUInt8(eventTypeByte);
          w.writeUInt8(event.amount);
          break;
        case "pitchBend":
          eventTypeByte = 224 | event.channel;
          if (eventTypeByte !== lastEventTypeByte) w.writeUInt8(eventTypeByte);
          var value14 = 8192 + event.value;
          var lsb14 = value14 & 127;
          var msb14 = value14 >> 7 & 127;
          w.writeUInt8(lsb14);
          w.writeUInt8(msb14);
          break;
        default:
          throw "Unrecognized event type: " + type;
      }
      return eventTypeByte;
    }
    function Writer() {
      this.buffer = [];
    }
    Writer.prototype.writeUInt8 = function(v) {
      this.buffer.push(v & 255);
    };
    Writer.prototype.writeInt8 = Writer.prototype.writeUInt8;
    Writer.prototype.writeUInt16 = function(v) {
      var b0 = v >> 8 & 255, b1 = v & 255;
      this.writeUInt8(b0);
      this.writeUInt8(b1);
    };
    Writer.prototype.writeInt16 = Writer.prototype.writeUInt16;
    Writer.prototype.writeUInt24 = function(v) {
      var b0 = v >> 16 & 255, b1 = v >> 8 & 255, b2 = v & 255;
      this.writeUInt8(b0);
      this.writeUInt8(b1);
      this.writeUInt8(b2);
    };
    Writer.prototype.writeInt24 = Writer.prototype.writeUInt24;
    Writer.prototype.writeUInt32 = function(v) {
      var b0 = v >> 24 & 255, b1 = v >> 16 & 255, b2 = v >> 8 & 255, b3 = v & 255;
      this.writeUInt8(b0);
      this.writeUInt8(b1);
      this.writeUInt8(b2);
      this.writeUInt8(b3);
    };
    Writer.prototype.writeInt32 = Writer.prototype.writeUInt32;
    Writer.prototype.writeBytes = function(arr) {
      this.buffer = this.buffer.concat(Array.prototype.slice.call(arr, 0));
    };
    Writer.prototype.writeString = function(str) {
      var i, len = str.length, arr = [];
      for (i = 0; i < len; i++) {
        arr.push(str.codePointAt(i));
      }
      this.writeBytes(arr);
    };
    Writer.prototype.writeVarInt = function(v) {
      if (v < 0) throw "Cannot write negative variable-length integer";
      if (v <= 127) {
        this.writeUInt8(v);
      } else {
        var i = v;
        var bytes = [];
        bytes.push(i & 127);
        i >>= 7;
        while (i) {
          var b = i & 127 | 128;
          bytes.push(b);
          i >>= 7;
        }
        this.writeBytes(bytes.reverse());
      }
    };
    Writer.prototype.writeChunk = function(id, data) {
      this.writeString(id);
      this.writeUInt32(data.length);
      this.writeBytes(data);
    };
    module2.exports = writeMidi2;
  }
});

// node_modules/midi-file/index.js
var require_midi_file = __commonJS({
  "node_modules/midi-file/index.js"(exports2) {
    exports2.parseMidi = require_midi_parser();
    exports2.writeMidi = require_midi_writer();
  }
});

// ../lmnl-skill/scripts/lmnl-entry.ts
var lmnl_entry_exports = {};
__export(lmnl_entry_exports, {
  exportMidi: () => exportMidi,
  formatLMNL: () => formatLMNL,
  importMidi: () => importMidi,
  parseLMNL: () => parseLMNL,
  serializeLMNL: () => serializeLMNL,
  validateLMNL: () => validateLMNL
});
module.exports = __toCommonJS(lmnl_entry_exports);
var import_node_fs = __toESM(require("node:fs"));
var import_node_path = __toESM(require("node:path"));
var import_node_process = __toESM(require("node:process"));

// src/lmnl/formatter.ts
function formatLMNL(source) {
  const output = [];
  let section = "none";
  const blank = () => {
    if (output.length && output.at(-1) !== "") output.push("");
  };
  for (const rawLine of source.replace(/\r/g, "").split("\n")) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (trimmed === "META:" || trimmed === "TRACKS:" || trimmed === "DRUM_MAP:") {
      blank();
      output.push(trimmed);
      section = trimmed === "META:" ? "meta" : trimmed === "TRACKS:" ? "tracks" : "drum_map";
      continue;
    }
    if (/^BAR\s+\d+:$/.test(trimmed)) {
      blank();
      output.push(trimmed);
      section = "bar";
      continue;
    }
    if (section === "bar") output.push(`${trimmed.startsWith("-") ? "    " : "  "}${trimmed}`);
    else if (section === "meta" || section === "tracks" || section === "drum_map") output.push(`  ${trimmed}`);
    else output.push(trimmed);
  }
  while (output.at(-1) === "") output.pop();
  return `${output.join("\n")}
`;
}

// src/lmnl/rational.ts
var Rational = class _Rational {
  numerator;
  denominator;
  constructor(numerator, denominator = 1n) {
    if (denominator === 0n) throw new Error("Rational denominator cannot be zero");
    const sign = denominator < 0n ? -1n : 1n;
    const divisor = gcd(numerator, denominator);
    this.numerator = numerator / divisor * sign;
    this.denominator = denominator / divisor * sign;
  }
  static from(value) {
    const text = String(value);
    if (!/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)) throw new Error(`Invalid decimal: ${text}`);
    const negative = text.startsWith("-");
    const unsigned = negative ? text.slice(1) : text;
    const [whole = "0", fraction = ""] = unsigned.split(".");
    const denominator = 10n ** BigInt(fraction.length);
    const numerator = BigInt(whole || "0") * denominator + BigInt(fraction || "0");
    return new _Rational(negative ? -numerator : numerator, denominator);
  }
  add(other) {
    return new _Rational(this.numerator * other.denominator + other.numerator * this.denominator, this.denominator * other.denominator);
  }
  subtract(other) {
    return new _Rational(this.numerator * other.denominator - other.numerator * this.denominator, this.denominator * other.denominator);
  }
  multiply(other) {
    return new _Rational(this.numerator * other.numerator, this.denominator * other.denominator);
  }
  divide(other) {
    return new _Rational(this.numerator * other.denominator, this.denominator * other.numerator);
  }
  compare(other) {
    const difference = this.numerator * other.denominator - other.numerator * this.denominator;
    return difference < 0n ? -1 : difference > 0n ? 1 : 0;
  }
  toNumber() {
    return Number(this.numerator) / Number(this.denominator);
  }
};
function gcd(left, right) {
  let a = left < 0n ? -left : left;
  let b = right < 0n ? -right : right;
  while (b !== 0n) [a, b] = [b, a % b];
  return a || 1n;
}

// src/lmnl/lexer.ts
function isEscaped(text, index) {
  let backslashes = 0;
  for (let cursor = index - 1; cursor >= 0 && text[cursor] === "\\"; cursor--) backslashes++;
  return backslashes % 2 === 1;
}
function isSharpAccidental(line, index) {
  if (!/[A-G]/.test(line[index - 1] ?? "")) return false;
  const remainder = line.slice(index + 1);
  return /^(?:-?\d(?:[+-]\d+c)?\b|_(?:major|minor)\b)/.test(remainder);
}
function stripLMNLComment(line) {
  let quoted2 = false;
  for (let index = 0; index < line.length; index++) {
    if (line[index] === '"' && !isEscaped(line, index)) quoted2 = !quoted2;
    if (line[index] === "#" && !quoted2 && !isSharpAccidental(line, index)) return line.slice(0, index);
  }
  return line;
}

// src/lmnl/timeline.ts
function normalizeTempoMap(changes, fallbackBpm) {
  const sorted = [...changes].sort((a, b) => a.quarterPosition - b.quarterPosition || a.line - b.line);
  const deduplicated = [];
  for (const change of sorted) {
    const previous = deduplicated.at(-1);
    if (previous?.quarterPosition === change.quarterPosition) deduplicated[deduplicated.length - 1] = change;
    else deduplicated.push(change);
  }
  if (!deduplicated.length || deduplicated[0].quarterPosition > 0) deduplicated.unshift({ quarterPosition: 0, bpm: fallbackBpm, bar: 1, line: 0 });
  return deduplicated;
}
function barAtQuarter(barMap, quarter) {
  if (!barMap.length) return void 0;
  return barMap[barIndexAtQuarter(barMap, quarter)];
}
function barIndexAtQuarter(barMap, quarter) {
  let low = 0;
  let high = barMap.length;
  const target = quarter + 1e-9;
  while (low < high) {
    const middle = low + high >>> 1;
    if (barMap[middle].quarterStart <= target) low = middle + 1;
    else high = middle;
  }
  return Math.max(0, low - 1);
}
function mergeTiedNotes(events) {
  const consumed = /* @__PURE__ */ new Set();
  const output = [];
  const ordered = [...events].sort((a, b) => a.quarterPosition - b.quarterPosition || a.line - b.line);
  for (const event of ordered) {
    if (consumed.has(event.id)) continue;
    if (event.type !== "note" && event.type !== "drum" || !event.tieNext) {
      output.push(event);
      continue;
    }
    const merged = { ...event, sourceLines: [event.line], tieNext: false };
    let cursor = event;
    while (cursor.tieNext) {
      const expected = cursor.quarterPosition + cursor.quarterDuration;
      const next = ordered.find((candidate) => !consumed.has(candidate.id) && candidate.id !== event.id && candidate.type === event.type && candidate.trackId === event.trackId && candidate.pitch === event.pitch && (candidate.voice ?? 1) === (event.voice ?? 1) && Math.abs(candidate.quarterPosition - expected) < 1e-8);
      if (!next) break;
      consumed.add(next.id);
      merged.quarterDuration += next.quarterDuration;
      merged.sourceLines.push(next.line);
      cursor = next;
    }
    output.push(merged);
  }
  return output.sort((a, b) => a.quarterPosition - b.quarterPosition || a.trackId.localeCompare(b.trackId) || a.pitch - b.pitch);
}

// src/lmnl/validator.ts
var EVENT_TYPES = /* @__PURE__ */ new Set(["NOTE", "CHORD", "REST", "DRUM", "TUPLET", "CC", "BEND", "PROGRAM", "MARK"]);
var TRACK_TYPES = /* @__PURE__ */ new Set(["pitched", "percussion"]);
var DYNAMICS = /* @__PURE__ */ new Set(["ppp", "pp", "p", "mp", "mf", "f", "ff", "fff"]);
var ARTICULATIONS = /* @__PURE__ */ new Set(["staccato", "tenuto", "accent", "marcato", "fermata"]);
var DEFAULT_DRUMS = /* @__PURE__ */ new Set(["kick", "snare", "clap", "hihat_c", "hihat_o", "tom_low", "tom_mid", "tom_high", "crash", "ride"]);
var PITCH_PATTERN = /^(?:[A-G](?:#|b)?-?\d(?:[+-]\d+c)?|\d{1,3})$/;
var NUMBER_PATTERN = /^\d+(?:\.\d+)?$/;
function midiPitch(pitch) {
  const plain = pitch.replace(/[+-]\d+c$/, "");
  if (/^\d+$/.test(plain)) return Number(plain);
  const match = plain.match(/^([A-G])([#b]?)(-?\d)$/);
  if (!match) return null;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  return (Number(match[3]) + 1) * 12 + base[match[1]] + (match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0);
}
function columnOf(source, token) {
  if (!token) return Math.max(1, source.search(/\S/) + 1);
  const index = source.indexOf(token);
  return index < 0 ? Math.max(1, source.search(/\S/) + 1) : index + 1;
}
function validateLMNL(text) {
  const lines = text.replace(/\r/g, "").split("\n");
  const diagnostics = [];
  const declaredTracks = /* @__PURE__ */ new Map();
  const customDrums = /* @__PURE__ */ new Set();
  const seenMeta = /* @__PURE__ */ new Map();
  const seenBars = /* @__PURE__ */ new Map();
  const intervals = /* @__PURE__ */ new Map();
  let section = "none";
  let hasMeta = false, hasTracks = false, currentTrack = "", currentBar = 0;
  let signature = [4, 4], barLength = 4, previousBar = 0;
  let eventCount = 0;
  const add = (severity, code, line, message, suggestion, token) => {
    const source = lines[line - 1] ?? "";
    const column = columnOf(source, token);
    diagnostics.push({ severity, code, line, column, endColumn: Math.max(column, column + (token?.length ?? 1) - 1), message, suggestion, source });
  };
  const validatePitch = (pitch, line) => {
    if (!PITCH_PATTERN.test(pitch)) {
      add("error", "E301", line, `无效音高“${pitch}”。`, "使用科学音高记法（如 C4、F#3、Bb5）或 MIDI 编号 0..127。", pitch);
      return;
    }
    const midi = midiPitch(pitch);
    if (midi === null || midi < 0 || midi > 127) add("error", "E302", line, `音高“${pitch}”超出 MIDI 0..127 范围。`, "调整音名的八度或直接使用 0..127 的 MIDI 音高。", pitch);
  };
  const validateParams = (params, line) => {
    let voice = 1, tie = false;
    const trimmed = params.trim();
    if (!trimmed) return { voice, tie };
    const parts = trimmed.split(/\s+/);
    for (const part of parts) {
      const match = part.match(/^([A-Za-z_][\w-]*)=(\S+)$/);
      if (!match) {
        add("error", "E401", line, `无法识别参数“${part}”。`, "参数必须使用名称=值，例如 dyn=mf art=staccato voice=2 tie=next。", part);
        continue;
      }
      const [, name, value] = match;
      if (name === "dyn") {
        const numeric = /^\d+$/.test(value) ? Number(value) : null;
        if (!DYNAMICS.has(value) && (numeric === null || numeric < 1 || numeric > 127)) add("error", "E402", line, `力度“${value}”无效。`, "使用 ppp、pp、p、mp、mf、f、ff、fff 或 1..127。", part);
      } else if (name === "art") {
        if (!ARTICULATIONS.has(value)) add("warning", "W401", line, `“${value}”不是 LMNL 的内置演奏法。`, "内置值是 staccato、tenuto、accent、marcato、fermata；保留其他值前，请确认播放器能够识别。", part);
      } else if (name === "voice") {
        if (!/^\d+$/.test(value) || Number(value) < 1) add("error", "E403", line, `声部编号“${value}”无效。`, "voice 必须是从 1 开始的正整数。", part);
        else voice = Number(value);
      } else if (name === "tie") {
        if (value !== "next") add("error", "E404", line, `延音参数只支持 tie=next，不能使用“${part}”。`, "将其改为 tie=next。", part);
        else tie = true;
      } else add("error", "E405", line, `未知参数“${name}”。`, "可用参数只有 dyn、art、voice、tie。", part);
    }
    return { voice, tie };
  };
  const addInterval = (track, voice, start, duration, line, eventType) => {
    if (duration <= 0) return;
    const key = JSON.stringify([currentBar, track, voice]);
    const list = intervals.get(key) ?? [];
    const end = start + duration;
    const overlap = list.find((item) => start < item.end - 1e-9 && end > item.start + 1e-9);
    if (overlap) add("warning", "W501", line, `音轨“${track}”的 voice=${voice} 与第 ${overlap.line} 行重叠。`, eventType === "REST" ? "同一声部的休止区间不应重叠；请合并休止，或调整其中一段的起点和时值。" : "独立声部应使用不同 voice；同起同止的一组音可以合并为 CHORD。若重叠是有意的，可保留原文。", "@");
    list.push({ start, end, line, source: lines[line - 1] });
    intervals.set(key, list);
  };
  lines.forEach((rawLine, index) => {
    const lineNo = index + 1;
    const line = stripLMNLComment(rawLine).trimEnd();
    const trimmed = line.trim();
    if (!trimmed) return;
    if (trimmed === "META:") {
      if (hasMeta) add("error", "E101", lineNo, "META 区块重复。", "整份文档只保留一个 META 区块。", "META");
      if (section !== "none") add("warning", "W101", lineNo, "META 不在文档开头。", "将 META 移到文档最前面。", "META");
      hasMeta = true;
      section = "meta";
      currentTrack = "";
      return;
    }
    if (trimmed === "TRACKS:") {
      if (!hasMeta) add("error", "E102", lineNo, "TRACKS 出现在 META 之前。", "先写 META，再写 TRACKS。", "TRACKS");
      if (hasTracks) add("error", "E103", lineNo, "TRACKS 区块重复。", "将所有音轨声明合并到一个 TRACKS 区块。", "TRACKS");
      hasTracks = true;
      section = "tracks";
      currentTrack = "";
      return;
    }
    if (trimmed === "DRUM_MAP:") {
      if (!hasTracks) add("error", "E104", lineNo, "DRUM_MAP 必须位于 TRACKS 之后。", "先声明 TRACKS，再写可选 DRUM_MAP。", "DRUM_MAP");
      section = "drum_map";
      currentTrack = "";
      return;
    }
    const barHeader = trimmed.match(/^BAR\s+(\d+):$/);
    if (barHeader) {
      if (!hasTracks) add("error", "E105", lineNo, "BAR 出现在 TRACKS 之前。", "先声明 META 和 TRACKS。", "BAR");
      currentBar = Number(barHeader[1]);
      if (currentBar < 1) add("error", "E106", lineNo, "小节编号必须是正整数。", "把编号改成 1 或其他尚未使用的正整数。", barHeader[1]);
      if (seenBars.has(currentBar)) add("error", "E107", lineNo, `BAR ${currentBar} 重复，首次出现在第 ${seenBars.get(currentBar)} 行。`, "每个小节编号只能出现一次。", String(currentBar));
      if (previousBar && currentBar !== previousBar + 1) add("warning", "W102", lineNo, `小节编号不连续：BAR ${previousBar} 后出现 BAR ${currentBar}。`, `若中间没有缺失的小节，将这里改为 BAR ${previousBar + 1}；编号跳跃不会自动插入空白小节。`, String(currentBar));
      if (!previousBar && currentBar !== 1) add("warning", "W103", lineNo, `第一个小节是 BAR ${currentBar}，不是 BAR 1。`, "若这就是作品的第一小节，将编号改为 BAR 1。", String(currentBar));
      seenBars.set(currentBar, lineNo);
      previousBar = currentBar;
      section = "bar";
      currentTrack = "";
      return;
    }
    if (/^BAR\b/.test(trimmed)) {
      add("error", "E108", lineNo, "小节标题格式无效。", "使用 BAR 1:、BAR 2: 这种格式。", "BAR");
      return;
    }
    if (section === "meta") {
      const match = trimmed.match(/^(title|bpm|key|sig):\s*(.*)$/);
      if (!match) {
        add("error", "E110", lineNo, "无法识别 META 字段。", "允许的字段为 title、bpm、key、sig。");
        return;
      }
      const [, name, value] = match;
      if (seenMeta.has(name)) add("warning", "W110", lineNo, `META 字段“${name}”重复，首次出现在第 ${seenMeta.get(name)} 行。`, "删除重复字段，避免值覆盖。", name);
      seenMeta.set(name, lineNo);
      if (name === "title" && !/^"(?:[^"\\]|\\.)*"$/.test(value)) add("error", "E111", lineNo, "title 必须是完整的双引号字符串。", '例如 title: "My Song"。', value || "title");
      if (name === "bpm" && (!NUMBER_PATTERN.test(value) || Number(value) <= 0)) add("error", "E112", lineNo, `BPM“${value}”无效。`, "bpm 必须是大于 0 的数字，例如 bpm: 120。", value || "bpm");
      if (name === "key" && !/^[A-G](?:#|b)?_(?:major|minor)$/.test(value)) add("warning", "W111", lineNo, `调性“${value}”不符合调名格式。`, "写成 C_major、F#_minor 或 Bb_major 这样的形式。", value || "key");
      if (name === "sig") {
        const sig = value.match(/^(\d+)\/(\d+)$/);
        if (!sig || Number(sig[1]) < 1 || ![1, 2, 4, 8, 16, 32].includes(Number(sig[2]))) add("error", "E113", lineNo, `拍号“${value}”无效。`, "分子须为正整数，分母只能是 1、2、4、8、16 或 32，例如 4/4、6/8、7/8。", value || "sig");
        else {
          signature = [Number(sig[1]), Number(sig[2])];
          barLength = signature[0] * 4 / signature[1];
        }
      }
      return;
    }
    if (section === "tracks") {
      if (!trimmed.startsWith("-")) {
        add("error", "E120", lineNo, "音轨声明必须以“-”开始。", "例如 - id: Piano | type: pitched | program: 0。");
        return;
      }
      const parts = trimmed.slice(1).split("|").map((part) => part.trim());
      const properties = /* @__PURE__ */ new Map();
      for (const part of parts) {
        const prop = part.match(/^(id|type|program|channel):\s*(\S(?:.*\S)?)$/);
        if (!prop) {
          add("error", "E121", lineNo, `无法识别音轨属性“${part}”。`, "属性写成“名称: 值”，可用名称为 id、type、program、channel。", part);
          continue;
        }
        if (properties.has(prop[1])) add("error", "E122", lineNo, `音轨属性“${prop[1]}”重复。`, "每个属性只写一次。", prop[1]);
        properties.set(prop[1], prop[2]);
      }
      const id = properties.get("id"), type = properties.get("type");
      if (!id) add("error", "E123", lineNo, "音轨缺少必需属性 id。", "添加 id: 唯一音轨名。", "-");
      if (!type) add("error", "E124", lineNo, "音轨缺少必需属性 type。", "添加 type: pitched 或 type: percussion。", "-");
      if (id) {
        if (/[:|#]/.test(id)) add("error", "E125", lineNo, `音轨 ID“${id}”包含保留符号。`, "换成不含冒号、竖线和 # 的名称，并同步修改 BAR 中的音轨标题。", id);
        if (declaredTracks.has(id)) add("error", "E126", lineNo, `音轨 ID“${id}”重复，首次出现在第 ${declaredTracks.get(id)?.line} 行。`, "为每条音轨使用唯一 ID。", id);
        else declaredTracks.set(id, { type: type ?? "", line: lineNo });
      }
      if (type && !TRACK_TYPES.has(type)) add("error", "E127", lineNo, `音轨类型“${type}”无效。`, "type 只能是 pitched 或 percussion。", type);
      for (const name of ["program", "channel"]) {
        const value = properties.get(name);
        if (value && (!/^\d+$/.test(value) || Number(value) < (name === "program" ? 0 : 1) || (name === "program" ? Number(value) > 127 : Number(value) > 256))) add("error", "E128", lineNo, `${name} 值“${value}”无效。`, name === "program" ? "program 必须是 0..127 的整数。" : "channel 必须是 1..256 的整数；17 以上通过标准 MIDI Port 映射。", value);
      }
      return;
    }
    if (section === "drum_map") {
      const map = trimmed.match(/^([A-Za-z_][\w-]*):\s*(\d+)$/);
      if (!map) {
        add("error", "E130", lineNo, "鼓映射格式无效。", "使用名称: MIDI编号，例如 shaker: 70。");
        return;
      }
      if (Number(map[2]) > 127) add("error", "E131", lineNo, `鼓映射 MIDI 编号“${map[2]}”超出 0..127。`, "使用有效 MIDI 音高。", map[2]);
      if (customDrums.has(map[1])) add("warning", "W130", lineNo, `鼓名称“${map[1]}”重复映射。`, "删除重复映射。", map[1]);
      customDrums.add(map[1]);
      return;
    }
    if (section !== "bar") {
      add("error", "E140", lineNo, "内容不属于任何有效区块。", "检查是否缺少 META、TRACKS 或 BAR 标题。");
      return;
    }
    const barProperty = trimmed.match(/^(BPM|SIG|KEY)(?:\s+@(\S+))?:\s*(\S+)$/);
    if (barProperty) {
      currentTrack = "";
      const [, name, positionText2, value] = barProperty;
      if (positionText2) {
        if (name === "SIG") add("error", "E146", lineNo, "SIG 不支持小节内拍位。", "拍号变化会建立新的小节边界，请把 SIG 写在 BAR 开头并省略 @拍位。", `@${positionText2}`);
        else if (!NUMBER_PATTERN.test(positionText2)) add("error", "E147", lineNo, `${name} 拍位“@${positionText2}”无效。`, "拍位必须是十进制数字，例如 @2.5。", `@${positionText2}`);
        else if (Number(positionText2) < 1 || Number(positionText2) >= barLength + 1) add("error", "E148", lineNo, `${name} 拍位 @${positionText2} 超出 BAR ${currentBar} 的 ${signature.join("/")} 范围。`, `合法范围是 @1.0 到小于 @${barLength + 1}。`, `@${positionText2}`);
      }
      if (name === "BPM" && (!NUMBER_PATTERN.test(value) || Number(value) <= 0)) add("error", "E141", lineNo, `BPM“${value}”无效。`, "使用大于 0 的数字。", value);
      if (name === "SIG") {
        const sig = value.match(/^(\d+)\/(\d+)$/);
        if (!sig || Number(sig[1]) < 1 || ![1, 2, 4, 8, 16, 32].includes(Number(sig[2]))) add("error", "E142", lineNo, `拍号“${value}”无效。`, "分子须为正整数，分母只能是 1、2、4、8、16 或 32，例如 SIG: 3/4。", value);
        else {
          signature = [Number(sig[1]), Number(sig[2])];
          barLength = signature[0] * 4 / signature[1];
        }
      }
      if (name === "KEY" && !/^[A-G](?:#|b)?_(?:major|minor)$/.test(value)) add("warning", "W141", lineNo, `调性“${value}”不符合调名格式。`, "写成 G_major、D_minor 或 Bb_major 这样的形式。", value);
      return;
    }
    const harmony = trimmed.match(/^HARMONY(?:\s+@(\S+))?:\s*(.+)$/);
    if (harmony) {
      currentTrack = "";
      const position2 = harmony[1] ?? "1.0", label = harmony[2];
      if (!NUMBER_PATTERN.test(position2)) add("error", "E143", lineNo, `和声拍位“${position2}”无效。`, "使用 @1.0、@2.5 等十进制拍位。", position2);
      else if (Number(position2) < 1 || Number(position2) >= barLength + 1) add("error", "E144", lineNo, `和声拍位 @${position2} 超出 BAR ${currentBar} 的 ${signature.join("/")} 范围。`, `合法范围是 @1.0 到小于 @${barLength + 1}。`, position2);
      if (!/^"(?:[^"\\]|\\.)*"$/.test(label)) add("error", "E145", lineNo, "HARMONY 标签必须使用完整双引号。", '例如 HARMONY: "Cmaj7"。', label);
      return;
    }
    const trackHeader = trimmed.match(/^([^:]+):$/);
    if (trackHeader && !trimmed.startsWith("-")) {
      currentTrack = trackHeader[1].trim();
      if (!declaredTracks.has(currentTrack)) {
        const caseMatch = [...declaredTracks.keys()].find((id) => id.toLowerCase() === currentTrack.toLowerCase());
        add("error", "E150", lineNo, `音轨“${currentTrack}”未声明。`, caseMatch ? `音轨 ID 区分大小写；是否应写为“${caseMatch}:”？` : "先在 TRACKS 中声明完全相同的 id。", currentTrack);
      }
      return;
    }
    if (!trimmed.startsWith("-")) {
      add("error", "E151", lineNo, "无法识别的小节内容。", "小节中只能包含 BPM、SIG、KEY、HARMONY、音轨标题或事件。");
      return;
    }
    if (!currentTrack) {
      add("error", "E152", lineNo, "事件不在任何音轨块中。", "在事件前添加已声明的音轨标题，例如 Piano:。", "-");
      return;
    }
    eventCount++;
    const event = trimmed.match(/^-\s+@(\S+)\s+([A-Za-z_]+)(?:\s+(.*))?$/);
    if (!event) {
      add("error", "E200", lineNo, "事件格式无效。", "使用 - @位置 事件类型 事件内容 [参数...]。", "-");
      return;
    }
    const [, positionText, eventType, body = ""] = event;
    if (!NUMBER_PATTERN.test(positionText)) {
      add("error", "E201", lineNo, `事件拍位“@${positionText}”无效。`, "拍位必须是十进制数字，例如 @1.0 或 @2.75。", `@${positionText}`);
      return;
    }
    const position = Number(positionText), start = position - 1;
    if (position < 1 || position >= barLength + 1) add("error", "E202", lineNo, `事件起点 @${positionText} 超出 BAR ${currentBar} 的 ${signature.join("/")} 范围。`, `合法起点是 @1.0 到小于 @${barLength + 1}。`, `@${positionText}`);
    if (!EVENT_TYPES.has(eventType)) {
      add("error", "E203", lineNo, `未知事件类型“${eventType}”。`, "使用 NOTE、CHORD、REST、DRUM、TUPLET、CC、BEND、PROGRAM 或 MARK。", eventType);
      return;
    }
    const trackType = declaredTracks.get(currentTrack)?.type;
    if (eventType === "DRUM" && trackType === "pitched") add("warning", "W203", lineNo, `DRUM 事件位于 pitched 音轨“${currentTrack}”中。`, "若这是鼓轨，将音轨声明改为 type: percussion；若只是借鼓名映射选择 MIDI 音高，可保留原文。", "DRUM");
    if (["NOTE", "CHORD", "TUPLET"].includes(eventType) && trackType === "percussion") add("warning", "W204", lineNo, `${eventType} 事件位于 percussion 音轨“${currentTrack}”中。`, "若要演奏确定音高，将音轨声明改为 pitched；普通鼓事件使用 DRUM。", eventType);
    let duration = 0, params = "", voice = 1, tie = false;
    if (eventType === "NOTE") {
      const match = body.match(/^(\S+)\s+(\S+)(?:\s+(.*))?$/);
      if (!match) {
        add("error", "E210", lineNo, "NOTE 内容不完整。", "格式：NOTE 音高 时值 [参数]。", "NOTE");
        return;
      }
      validatePitch(match[1], lineNo);
      if (!NUMBER_PATTERN.test(match[2]) || Number(match[2]) <= 0) add("error", "E211", lineNo, `NOTE 时值“${match[2]}”无效。`, "时值必须是大于 0 的十进制数。", match[2]);
      else duration = Number(match[2]);
      params = match[3] ?? "";
    } else if (eventType === "CHORD") {
      const match = body.match(/^\[([^\]]*)\]\s+(\S+)(?:\s+(.*))?$/);
      if (!match) {
        add("error", "E220", lineNo, "CHORD 内容格式无效。", "格式：CHORD [C4,E4,G4] 时值 [参数]。", "CHORD");
        return;
      }
      const pitches = match[1].split(",").map((item) => item.trim()).filter(Boolean);
      if (pitches.length < 2) add("error", "E221", lineNo, "CHORD 至少需要两个音高。", "单音使用 NOTE；和弦使用至少两个逗号分隔音高。", `[${match[1]}]`);
      pitches.forEach((pitch) => validatePitch(pitch, lineNo));
      if (!NUMBER_PATTERN.test(match[2]) || Number(match[2]) <= 0) add("error", "E222", lineNo, `CHORD 时值“${match[2]}”无效。`, "时值必须大于 0。", match[2]);
      else duration = Number(match[2]);
      params = match[3] ?? "";
    } else if (eventType === "REST") {
      const match = body.match(/^(\S+)(?:\s+(.*))?$/);
      if (!match || !NUMBER_PATTERN.test(match[1]) || Number(match[1]) <= 0) {
        add("error", "E230", lineNo, "REST 需要一个大于 0 的时值。", "例如 REST 1.0。", "REST");
        return;
      }
      duration = Number(match[1]);
      params = match[2] ?? "";
    } else if (eventType === "DRUM") {
      const match = body.match(/^(\[[^\]]*\]|\S+)(?:\s+(\d+(?:\.\d+)?))?(?:\s+(.*))?$/);
      if (!match) {
        add("error", "E240", lineNo, "DRUM 内容格式无效。", "例如 DRUM kick 或 DRUM [kick,hihat_c] 0.25 dyn=mf。", "DRUM");
        return;
      }
      const names = match[1].replace(/^\[|\]$/g, "").split(",").map((item) => item.trim()).filter(Boolean);
      if (!names.length) add("error", "E241", lineNo, "DRUM 列表不能为空。", "至少指定一个默认或自定义鼓名。", match[1]);
      names.forEach((name) => {
        if (!DEFAULT_DRUMS.has(name) && !customDrums.has(name)) add("error", "E242", lineNo, `未知鼓名“${name}”。`, "使用默认鼓名，或先在 DRUM_MAP 中声明。", name);
      });
      duration = match[2] ? Number(match[2]) : 0.25;
      params = match[3] ?? "";
    } else if (eventType === "TUPLET") {
      const match = body.match(/^(\d+):(\d+)\s+\[([^\]]*)\]\s+(\S+)(?:\s+(.*))?$/);
      if (!match) {
        add("error", "E250", lineNo, "TUPLET 内容格式无效。", "例如 TUPLET 3:2 [C4,D4,E4] 1.0。", "TUPLET");
        return;
      }
      const left = Number(match[1]), right = Number(match[2]), pitches = match[3].split(",").map((item) => item.trim()).filter(Boolean);
      if (left < 2 || right < 1) add("error", "E251", lineNo, `连音比例“${left}:${right}”无效。`, "左侧必须是大于等于 2 的整数，右侧必须是正整数。", `${left}:${right}`);
      if (pitches.length !== left) add("error", "E252", lineNo, `TUPLET 比例左侧为 ${left}，但列表包含 ${pitches.length} 个音。`, `提供恰好 ${left} 个音高。`, `[${match[3]}]`);
      pitches.forEach((pitch) => validatePitch(pitch, lineNo));
      if (!NUMBER_PATTERN.test(match[4]) || Number(match[4]) <= 0) add("error", "E253", lineNo, `TUPLET 总时值“${match[4]}”无效。`, "总时值必须大于 0。", match[4]);
      else duration = Number(match[4]);
      params = match[5] ?? "";
    } else if (eventType === "CC") {
      const match = body.match(/^(\S+)\s+(\S+)$/);
      if (!match || !/^\d+$/.test(match[1]) || !/^\d+$/.test(match[2])) {
        add("error", "E260", lineNo, "CC 需要两个整数：控制器编号和值。", "例如 CC 64 127。", "CC");
        return;
      }
      if (Number(match[1]) > 127) add("error", "E261", lineNo, `CC 编号“${match[1]}”超出 0..127。`, "使用有效控制器编号。", match[1]);
      if (Number(match[2]) > 127) add("error", "E262", lineNo, `CC 值“${match[2]}”超出 0..127。`, "使用 0..127 的值。", match[2]);
    } else if (eventType === "BEND") {
      if (!/^-?\d+$/.test(body) || Number(body) < -8192 || Number(body) > 8191) add("error", "E270", lineNo, `BEND 值“${body}”无效。`, "使用 -8192..8191 的整数，0 表示居中。", body || "BEND");
    } else if (eventType === "PROGRAM") {
      if (!/^\d+$/.test(body) || Number(body) > 127) add("error", "E275", lineNo, `PROGRAM 值“${body}”无效。`, "使用 0..127 的 GM Program 编号。", body || "PROGRAM");
    } else if (eventType === "MARK") {
      if (!/^"(?:[^"\\]|\\.)*"$/.test(body)) add("error", "E280", lineNo, "MARK 文本必须使用完整双引号。", '例如 MARK "Verse"。', body || "MARK");
    }
    if (params) ({ voice, tie } = validateParams(params, lineNo));
    if (duration > 0) {
      const end = start + duration;
      if (end > barLength + 1e-9) add("warning", "W201", lineNo, `事件终点相对小节起点为 ${end.toFixed(3)}，超过 ${signature.join("/")} 的小节长度 ${barLength}。`, eventType === "REST" ? "在小节线处截断这段休止；如需明确下一小节的休止，再从下一小节的 @1.0 另写一段。" : tie ? "在小节线处截断这一段，并从下一小节的 @1.0 写后续片段；前一段保留 tie=next。" : "在小节线处拆成两段；若声音需要连续，在前一段添加 tie=next。", "@");
      if (["NOTE", "CHORD", "REST", "TUPLET"].includes(eventType)) addInterval(currentTrack, voice, start, duration, lineNo, eventType);
    }
  });
  if (!hasMeta) add("error", "E001", 1, "文档缺少 META 区块。", "在文档开头添加 META。");
  if (!hasTracks) add("error", "E002", 1, "文档缺少 TRACKS 区块。", "在 META 后添加 TRACKS。");
  if (!seenBars.size) add("error", "E003", 1, "文档没有任何 BAR。", "至少添加 BAR 1。");
  if (hasMeta) {
    for (const field of ["title", "bpm", "key", "sig"]) if (!seenMeta.has(field)) add("warning", "W001", 1, `META 未显式设置“${field}”，将使用默认值。`, `在 META 中写出 ${field}，可避免续写或转换时依赖隐含默认值。`, "META");
  }
  if (hasTracks && !declaredTracks.size) add("error", "E004", 1, "TRACKS 中没有有效音轨声明。", "至少声明一条带 id 和 type 的音轨。", "TRACKS");
  diagnostics.sort((a, b) => a.line - b.line || a.column - b.column || (a.severity === "error" ? -1 : 1));
  const errors = diagnostics.filter((item) => item.severity === "error").length;
  const warnings = diagnostics.length - errors;
  return { valid: errors === 0, diagnostics, summary: { errors, warnings, lines: lines.length, bars: seenBars.size, tracks: declaredTracks.size, events: eventCount } };
}

// src/lmnl/parser.ts
var COLORS = ["#7c6ff2", "#42d392", "#f6c85f", "#ff7a90", "#56b4e9", "#c084fc", "#e78ac3", "#a6d854"];
var DYNAMICS2 = { ppp: 30, pp: 42, p: 54, mp: 68, mf: 82, f: 98, ff: 112, fff: 122 };
var DEFAULT_DRUMS2 = { kick: 36, snare: 38, clap: 39, hihat_c: 42, hihat_o: 46, tom_low: 45, tom_mid: 47, tom_high: 50, crash: 49, ride: 51 };
function parseParameters(text = "") {
  const values = Object.fromEntries([...text.matchAll(/\b(dyn|art|voice|tie)=([^\s]+)/g)].map((match) => [match[1], match[2]]));
  const numericVelocity = Number(values.dyn);
  return {
    velocity: DYNAMICS2[values.dyn] ?? (Number.isInteger(numericVelocity) ? Math.max(1, Math.min(127, numericVelocity)) : 82),
    voice: Math.max(1, Number(values.voice) || 1),
    articulation: values.art,
    tieNext: values.tie === "next"
  };
}
function pitchInfo(value) {
  if (/^\d+$/.test(value)) {
    const midi2 = Number(value);
    return midi2 >= 0 && midi2 <= 127 ? { midi: midi2, cents: 0 } : null;
  }
  const match = value.match(/^([A-Ga-g])([#b]?)(-?\d)(?:([+-]\d+)c)?$/);
  if (!match) return null;
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = (Number(match[3]) + 1) * 12 + base[match[1].toUpperCase()] + (match[2] === "#" ? 1 : match[2] === "b" ? -1 : 0);
  return midi >= 0 && midi <= 127 ? { midi, cents: Number(match[4] || 0) } : null;
}
function parseLMNL(text) {
  const validation = validateLMNL(text);
  const lines = text.replace(/\r/g, "").split("\n");
  const tracks = [];
  const rawEvents = [];
  const harmonies = [];
  const tempoChanges = [];
  const timeSignatureChanges = [];
  const keyChanges = [];
  const barMap = [];
  const drumMap = { ...DEFAULT_DRUMS2 };
  let title = "Untitled", initialBpm = 120, initialKey = "C_major";
  let initialSignature = [4, 4];
  let currentBpm = initialBpm, currentKey = initialKey, currentSignature = initialSignature;
  let section = "", currentTrack = "", currentBar;
  let barStart = Rational.from(0), currentBarLength = Rational.from(4);
  let eventSerial = 0;
  const finishCurrentBar = () => {
    if (!currentBar) return;
    currentBar.quarterLength = currentBarLength.toNumber();
    barStart = barStart.add(currentBarLength);
  };
  const pushNote = (kind, pitchText, absolute, duration, line, params, label) => {
    const pitch = pitchInfo(pitchText);
    if (!pitch || !currentBar) return;
    rawEvents.push({
      id: `e-${line}-${eventSerial++}`,
      type: kind === "DRUM" ? "drum" : "note",
      sourceKind: kind,
      trackId: currentTrack,
      quarterPosition: absolute.toNumber(),
      quarterDuration: duration.toNumber(),
      pitch: pitch.midi,
      cents: pitch.cents,
      velocity: params.velocity,
      channel: tracks.find((track) => track.id === currentTrack)?.channel,
      voice: params.voice,
      articulation: params.articulation,
      tieNext: params.tieNext,
      line,
      bar: currentBar.number,
      label
    });
  };
  lines.forEach((rawLine, index) => {
    const lineNo = index + 1;
    const trimmed = stripLMNLComment(rawLine).trim();
    if (!trimmed) return;
    if (/^(META|TRACKS|DRUM_MAP):$/.test(trimmed)) {
      section = trimmed.slice(0, -1);
      currentTrack = "";
      return;
    }
    const barHeader = trimmed.match(/^BAR\s+(\d+):$/);
    if (barHeader) {
      finishCurrentBar();
      section = "BAR";
      currentTrack = "";
      currentBarLength = new Rational(BigInt(currentSignature[0] * 4), BigInt(currentSignature[1]));
      currentBar = { number: Number(barHeader[1]), quarterStart: barStart.toNumber(), quarterLength: currentBarLength.toNumber(), bpm: currentBpm, signature: [...currentSignature], key: currentKey, line: lineNo };
      barMap.push(currentBar);
      return;
    }
    if (section === "META") {
      const meta = trimmed.match(/^(title|bpm|key|sig):\s*(.+)$/);
      if (!meta) return;
      const value = meta[2].replace(/^"|"$/g, "");
      if (meta[1] === "title") title = value;
      if (meta[1] === "bpm" && Number(value) > 0) initialBpm = currentBpm = Number(value);
      if (meta[1] === "key") initialKey = currentKey = value;
      if (meta[1] === "sig") {
        const [numerator, denominator] = value.split("/").map(Number);
        if (numerator > 0 && denominator > 0) initialSignature = currentSignature = [numerator, denominator];
      }
      return;
    }
    if (section === "TRACKS" && trimmed.startsWith("-")) {
      const properties = Object.fromEntries(trimmed.slice(1).split("|").map((part) => part.trim().split(/:\s*/, 2)));
      if (!properties.id || !properties.type || tracks.some((track) => track.id === properties.id)) return;
      tracks.push({ id: properties.id, type: properties.type === "percussion" ? "percussion" : "pitched", program: Number(properties.program) || 0, channel: properties.channel ? Number(properties.channel) : void 0, color: COLORS[tracks.length % COLORS.length] });
      return;
    }
    if (section === "DRUM_MAP") {
      const mapping = trimmed.match(/^([A-Za-z_][\w-]*):\s*(\d+)$/);
      if (mapping && Number(mapping[2]) <= 127) drumMap[mapping[1]] = Number(mapping[2]);
      return;
    }
    if (section !== "BAR" || !currentBar) return;
    const localBpm = trimmed.match(/^BPM(?:\s+@(\d+(?:\.\d+)?))?:\s*(\d+(?:\.\d+)?)$/);
    if (localBpm) {
      const position2 = Rational.from(localBpm[1] || "1.0");
      currentBpm = Number(localBpm[2]);
      if (position2.compare(Rational.from(1)) === 0) currentBar.bpm = currentBpm;
      tempoChanges.push({ quarterPosition: barStart.add(position2.subtract(Rational.from(1))).toNumber(), bpm: currentBpm, bar: currentBar.number, line: lineNo });
      currentTrack = "";
      return;
    }
    const localSignature = trimmed.match(/^SIG:\s*(\d+)\/(\d+)$/);
    if (localSignature) {
      currentSignature = [Number(localSignature[1]), Number(localSignature[2])];
      currentBarLength = new Rational(BigInt(currentSignature[0] * 4), BigInt(currentSignature[1]));
      currentBar.signature = [...currentSignature];
      currentBar.quarterLength = currentBarLength.toNumber();
      timeSignatureChanges.push({ quarterPosition: currentBar.quarterStart, numerator: currentSignature[0], denominator: currentSignature[1], bar: currentBar.number, line: lineNo });
      currentTrack = "";
      return;
    }
    const localKey = trimmed.match(/^KEY(?:\s+@(\d+(?:\.\d+)?))?:\s*(\S+)$/);
    if (localKey) {
      const position2 = Rational.from(localKey[1] || "1.0");
      currentKey = localKey[2];
      if (position2.compare(Rational.from(1)) === 0) currentBar.key = currentKey;
      keyChanges.push({ quarterPosition: barStart.add(position2.subtract(Rational.from(1))).toNumber(), key: currentKey, bar: currentBar.number, line: lineNo });
      currentTrack = "";
      return;
    }
    const harmony = trimmed.match(/^HARMONY(?:\s+@(\d+(?:\.\d+)?))?:\s*"([^"]*)"$/);
    if (harmony) {
      const position2 = Rational.from(harmony[1] || "1.0");
      harmonies.push({ bar: currentBar.number, position: position2.toNumber(), absolutePosition: barStart.add(position2.subtract(Rational.from(1))).toNumber(), label: harmony[2] });
      currentTrack = "";
      return;
    }
    const trackHeader = trimmed.match(/^([^:]+):$/);
    if (trackHeader) {
      currentTrack = trackHeader[1].trim();
      return;
    }
    const event = trimmed.match(/^-\s+@(\d+(?:\.\d+)?)\s+(NOTE|CHORD|REST|DRUM|TUPLET|CC|BEND|PROGRAM|MARK)\s*(.*)$/);
    if (!event || !tracks.some((track) => track.id === currentTrack)) return;
    const position = Rational.from(event[1]);
    const absolute = barStart.add(position.subtract(Rational.from(1)));
    const kind = event[2];
    const body = event[3];
    if (kind === "NOTE") {
      const match = body.match(/^(\S+)\s+(\d+(?:\.\d+)?)(?:\s+(.*))?$/);
      if (match) pushNote(kind, match[1], absolute, Rational.from(match[2]), lineNo, parseParameters(match[3]));
    } else if (kind === "CHORD") {
      const match = body.match(/^\[([^\]]+)\]\s+(\d+(?:\.\d+)?)(?:\s+(.*))?$/);
      if (match) {
        const params = parseParameters(match[3]), duration = Rational.from(match[2]);
        match[1].split(",").map((note) => note.trim()).forEach((note) => pushNote(kind, note, absolute, duration, lineNo, params));
      }
    } else if (kind === "DRUM") {
      const match = body.match(/^(\[[^\]]+\]|\S+)(?:\s+(\d+(?:\.\d+)?))?(?:\s+(.*))?$/);
      if (match) {
        const params = parseParameters(match[3]), duration = Rational.from(match[2] || ".25");
        match[1].replace(/^\[|\]$/g, "").split(",").map((name) => name.trim()).forEach((name) => {
          const pitch = drumMap[name];
          if (pitch === void 0) return;
          pushNote(kind, String(pitch), absolute, duration, lineNo, params, name);
        });
      }
    } else if (kind === "TUPLET") {
      const match = body.match(/^(\d+):(\d+)\s+\[([^\]]+)\]\s+(\d+(?:\.\d+)?)(?:\s+(.*))?$/);
      if (match) {
        const notes = match[3].split(",").map((note) => note.trim()), total = Rational.from(match[4]), params = parseParameters(match[5]);
        const unit = total.divide(new Rational(BigInt(notes.length)));
        notes.forEach((note, noteIndex) => pushNote(kind, note, absolute.add(unit.multiply(new Rational(BigInt(noteIndex)))), unit, lineNo, params));
      }
    } else if (kind === "CC") {
      const match = body.match(/^(\d+)\s+(\d+)$/);
      if (match) rawEvents.push({ id: `e-${lineNo}-${eventSerial++}`, type: "cc", sourceKind: kind, trackId: currentTrack, quarterPosition: absolute.toNumber(), quarterDuration: 0, pitch: 0, velocity: 0, controller: Number(match[1]), value: Number(match[2]), line: lineNo, bar: currentBar.number });
    } else if (kind === "BEND") {
      const value = Number(body);
      if (Number.isInteger(value)) rawEvents.push({ id: `e-${lineNo}-${eventSerial++}`, type: "bend", sourceKind: kind, trackId: currentTrack, quarterPosition: absolute.toNumber(), quarterDuration: 0, pitch: 0, velocity: 0, value, line: lineNo, bar: currentBar.number });
    } else if (kind === "PROGRAM") {
      const program = Number(body);
      if (Number.isInteger(program)) rawEvents.push({
        id: `e-${lineNo}-${eventSerial++}`,
        type: "program",
        sourceKind: kind,
        trackId: currentTrack,
        quarterPosition: absolute.toNumber(),
        quarterDuration: 0,
        pitch: 0,
        velocity: 0,
        program,
        channel: tracks.find((track) => track.id === currentTrack)?.channel,
        line: lineNo,
        bar: currentBar.number
      });
    } else if (kind === "MARK") {
      const match = body.match(/^"([\s\S]*)"$/);
      if (match) rawEvents.push({ id: `e-${lineNo}-${eventSerial++}`, type: "marker", sourceKind: kind, trackId: currentTrack, quarterPosition: absolute.toNumber(), quarterDuration: 0, pitch: 0, velocity: 0, label: match[1], line: lineNo, bar: currentBar.number });
    }
  });
  finishCurrentBar();
  const initialTempo = { quarterPosition: 0, bpm: initialBpm, bar: 1, line: 0 };
  const initialTimeSignature = { quarterPosition: 0, numerator: initialSignature[0], denominator: initialSignature[1], bar: 1, line: 0 };
  const initialKeyChange = { quarterPosition: 0, key: initialKey, bar: 1, line: 0 };
  const events = mergeTiedNotes(rawEvents);
  const quarterLength = Math.max(barStart.toNumber(), ...events.map((item) => item.quarterPosition + item.quarterDuration), 0);
  return {
    title,
    bpm: initialBpm,
    key: initialKey,
    signature: initialSignature,
    tracks,
    events,
    harmonies,
    tempoChanges: normalizeTempoMap([initialTempo, ...tempoChanges], initialBpm),
    timeSignatureChanges: [initialTimeSignature, ...timeSignatureChanges].sort((a, b) => a.quarterPosition - b.quarterPosition),
    keyChanges: [initialKeyChange, ...keyChanges].sort((a, b) => a.quarterPosition - b.quarterPosition),
    barMap,
    bars: barMap.length,
    quarterLength,
    issues: validation.diagnostics.map((item) => ({ line: item.line, column: item.column, endColumn: item.endColumn, code: item.code, severity: item.severity, message: item.message, suggestion: item.suggestion })),
    source: "lmnl"
  };
}

// src/lmnl/serializer.ts
var DEFAULT_DRUMS3 = /* @__PURE__ */ new Map([
  [36, "kick"],
  [38, "snare"],
  [39, "clap"],
  [42, "hihat_c"],
  [45, "tom_low"],
  [46, "hihat_o"],
  [47, "tom_mid"],
  [49, "crash"],
  [50, "tom_high"],
  [51, "ride"]
]);
var GM_DRUMS = /* @__PURE__ */ new Map([
  [35, "kick_acoustic"],
  [36, "kick"],
  [37, "side_stick"],
  [38, "snare"],
  [39, "clap"],
  [40, "snare_electric"],
  [41, "tom_floor_low"],
  [42, "hihat_c"],
  [43, "tom_floor_high"],
  [44, "hihat_pedal"],
  [45, "tom_low"],
  [46, "hihat_o"],
  [47, "tom_mid"],
  [48, "tom_high_mid"],
  [49, "crash"],
  [50, "tom_high"],
  [51, "ride"],
  [52, "china_cymbal"],
  [53, "ride_bell"],
  [54, "tambourine"],
  [55, "splash_cymbal"],
  [56, "cowbell"],
  [57, "crash_2"],
  [58, "vibraslap"],
  [59, "ride_2"],
  [60, "bongo_high"],
  [61, "bongo_low"],
  [62, "conga_mute_high"],
  [63, "conga_open_high"],
  [64, "conga_low"],
  [65, "timbale_high"],
  [66, "timbale_low"],
  [67, "agogo_high"],
  [68, "agogo_low"],
  [69, "cabasa"],
  [70, "maracas"],
  [71, "whistle_short"],
  [72, "whistle_long"],
  [73, "guiro_short"],
  [74, "guiro_long"],
  [75, "claves"],
  [76, "woodblock_high"],
  [77, "woodblock_low"],
  [78, "cuica_mute"],
  [79, "cuica_open"],
  [80, "triangle_mute"],
  [81, "triangle_open"]
]);
var FLAT_KEYS = /* @__PURE__ */ new Set([
  "F_major",
  "Bb_major",
  "Eb_major",
  "Ab_major",
  "Db_major",
  "Gb_major",
  "Cb_major",
  "D_minor",
  "G_minor",
  "C_minor",
  "F_minor",
  "Bb_minor",
  "Eb_minor",
  "Ab_minor"
]);
function decimal(value) {
  if (Math.abs(value - Math.round(value)) < 1e-12) return `${Math.round(value)}.0`;
  return value.toFixed(12).replace(/0+$/, "").replace(/\.$/, ".0");
}
function metadataNumber(value) {
  if (Math.abs(value - Math.round(value)) < 1e-4) return String(Math.round(value));
  return value.toFixed(6).replace(/0+$/, "").replace(/\.$/, "");
}
function quoted(value) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}
function cleanIdentifierText(value, replacement = "") {
  return [...value].map((character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127 || character === ":" || character === "|" || character === "#" ? replacement : character;
  }).join("");
}
function safeTrackIds(tracks) {
  const used = /* @__PURE__ */ new Set();
  const ids = /* @__PURE__ */ new Map();
  const safe = tracks.map((track, index) => {
    const cleaned = cleanIdentifierText(track.id, " ").replace(/\s+/g, " ").trim();
    const base = !cleaned || cleaned.startsWith("-") ? `Program ${track.program}` : cleaned;
    let id = base;
    let suffix = 2;
    while (used.has(id)) id = `${base} ${suffix++}`;
    used.add(id);
    ids.set(track.id, id);
    return { ...track, id };
  });
  return { tracks: safe, ids };
}
function pitchName(pitch, cents, key) {
  const names = FLAT_KEYS.has(key) ? ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"] : ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const base = `${names[pitch % 12]}${Math.floor(pitch / 12) - 1}`;
  return cents ? `${base}${cents > 0 ? "+" : ""}${Math.round(cents)}c` : base;
}
function drumName(pitch) {
  return GM_DRUMS.get(pitch) ?? `midi_${pitch}`;
}
function cleanAutomation(events) {
  const state = /* @__PURE__ */ new Map();
  return [...events].sort((a, b) => a.quarterPosition - b.quarterPosition || a.line - b.line).filter((event) => {
    if (event.type !== "cc" && event.type !== "bend" && event.type !== "program") return true;
    const key = event.type === "cc" ? `${event.trackId}|cc|${event.controller}` : event.type === "program" ? `channel|${event.channel ?? event.trackId}|program` : `${event.trackId}|bend`;
    const value = event.type === "program" ? event.program ?? 0 : event.value ?? 0;
    if (event.type === "bend" && value === 0 && !state.has(key)) {
      state.set(key, value);
      return false;
    }
    if (state.get(key) === value) return false;
    state.set(key, value);
    return true;
  });
}
function groupNotes(events, ids) {
  const notes = events.filter((event) => event.type === "note" || event.type === "drum");
  const others = events.filter((event) => event.type !== "note" && event.type !== "drum").map((event) => ({ ...event, trackId: ids.get(event.trackId) ?? event.trackId }));
  const buckets = /* @__PURE__ */ new Map();
  for (const event of notes) {
    const trackId = ids.get(event.trackId) ?? event.trackId;
    const key = [event.type, trackId, event.quarterPosition.toFixed(12), event.quarterDuration.toFixed(12), event.velocity, event.cents ?? 0, event.articulation ?? ""].join("|");
    const bucket = buckets.get(key) ?? [];
    bucket.push({ ...event, trackId });
    buckets.set(key, bucket);
  }
  const groups = [];
  for (const bucket of buckets.values()) {
    const layers = [];
    for (const event of bucket.sort((a, b) => a.pitch - b.pitch || a.line - b.line)) {
      let layer = layers.find((items) => !items.some((item) => item.pitch === event.pitch));
      if (!layer) {
        layer = [];
        layers.push(layer);
      }
      layer.push(event);
    }
    for (const layer of layers) {
      const first = layer[0];
      groups.push({
        kind: first.type,
        trackId: first.trackId,
        quarterPosition: first.quarterPosition,
        quarterDuration: first.quarterDuration,
        pitches: layer.map((event) => event.pitch),
        cents: first.cents ?? 0,
        velocity: first.velocity,
        articulation: first.articulation,
        voice: 1,
        order: Math.min(...layer.map((event) => event.line))
      });
    }
  }
  const byTrack = /* @__PURE__ */ new Map();
  for (const group of groups.filter((group2) => group2.kind === "note")) {
    const list = byTrack.get(group.trackId) ?? [];
    list.push(group);
    byTrack.set(group.trackId, list);
  }
  for (const list of byTrack.values()) {
    const voiceEnds = [];
    for (const group of list.sort((a, b) => a.quarterPosition - b.quarterPosition || a.order - b.order)) {
      let voice = voiceEnds.findIndex((end) => end <= group.quarterPosition + 1e-10);
      if (voice < 0) voice = voiceEnds.length;
      voiceEnds[voice] = group.quarterPosition + group.quarterDuration;
      group.voice = voice + 1;
    }
  }
  return { groups, others };
}
function normalizedBars(song, maximumPosition) {
  const fallbackLength = song.signature[0] * 4 / song.signature[1];
  const bars = song.barMap.length ? song.barMap.map((bar) => ({ ...bar, signature: [...bar.signature] })) : [{
    number: 1,
    quarterStart: 0,
    quarterLength: fallbackLength,
    bpm: song.bpm,
    signature: [...song.signature],
    key: song.key,
    line: 0
  }];
  while (maximumPosition >= bars.at(-1).quarterStart + bars.at(-1).quarterLength - 1e-9) {
    const previous = bars.at(-1);
    bars.push({ ...previous, number: previous.number + 1, quarterStart: previous.quarterStart + previous.quarterLength, line: 0 });
  }
  return bars;
}
function barIndexAt(bars, quarter) {
  let low = 0, high = bars.length;
  while (low < high) {
    const middle = low + high >>> 1;
    if (bars[middle].quarterStart <= quarter + 1e-9) low = middle + 1;
    else high = middle;
  }
  return Math.max(0, low - 1);
}
function serializeLMNL(song) {
  const { tracks, ids } = safeTrackIds(song.tracks);
  const cleaned = cleanAutomation(song.events);
  const { groups, others } = groupNotes(cleaned, ids);
  const maximumPosition = Math.max(
    0,
    ...groups.map((group) => group.quarterPosition + group.quarterDuration),
    ...others.map((event) => event.quarterPosition),
    ...song.tempoChanges.map((change) => change.quarterPosition),
    ...song.timeSignatureChanges.map((change) => change.quarterPosition),
    ...song.keyChanges.map((change) => change.quarterPosition)
  );
  const bars = normalizedBars(song, maximumPosition);
  const eventsByBar = /* @__PURE__ */ new Map();
  const push = (barIndex, event) => {
    const bar = eventsByBar.get(barIndex) ?? /* @__PURE__ */ new Map();
    const list = bar.get(event.trackId) ?? [];
    list.push(event);
    bar.set(event.trackId, list);
    eventsByBar.set(barIndex, bar);
  };
  for (const event of others) {
    const index = barIndexAt(bars, event.quarterPosition);
    push(index, { kind: event.type, trackId: event.trackId, quarterPosition: event.quarterPosition, quarterDuration: 0, source: event, order: event.line });
  }
  for (const group of groups) {
    const end = group.quarterPosition + group.quarterDuration;
    let cursor = group.quarterPosition;
    while (cursor < end - 1e-10) {
      const index = barIndexAt(bars, cursor);
      const barEnd = bars[index].quarterStart + bars[index].quarterLength;
      const fragmentEnd = Math.min(end, barEnd);
      push(index, {
        kind: "group",
        trackId: group.trackId,
        quarterPosition: cursor,
        quarterDuration: fragmentEnd - cursor,
        group,
        tieNext: fragmentEnd < end - 1e-10,
        order: group.order
      });
      cursor = fragmentEnd;
    }
  }
  const usedDrumPitches = [...new Set(groups.filter((group) => group.kind === "drum").flatMap((group) => group.pitches))].sort((a, b) => a - b);
  const initialTempo = song.tempoChanges.find((change) => Math.abs(change.quarterPosition) < 1e-9)?.bpm ?? song.bpm;
  const initialSignature = song.timeSignatureChanges.find((change) => Math.abs(change.quarterPosition) < 1e-9);
  const initialKey = song.keyChanges.find((change) => Math.abs(change.quarterPosition) < 1e-9)?.key ?? song.key;
  const signature = initialSignature ? [initialSignature.numerator, initialSignature.denominator] : song.signature;
  const lines = [
    "META:",
    `title: ${quoted(song.title || "Untitled")}`,
    `bpm: ${metadataNumber(initialTempo)}`,
    `key: ${initialKey}`,
    `sig: ${signature[0]}/${signature[1]}`,
    "TRACKS:",
    ...tracks.map((track) => `- id: ${track.id} | type: ${track.type} | program: ${track.program} | channel: ${track.channel ?? (track.type === "percussion" ? 10 : 1)}`)
  ];
  const customDrums = usedDrumPitches.filter((pitch) => !DEFAULT_DRUMS3.has(pitch));
  if (customDrums.length) lines.push("DRUM_MAP:", ...customDrums.map((pitch) => `${drumName(pitch)}: ${pitch}`));
  const trackOrder = new Map(tracks.map((track, index) => [track.id, index]));
  for (let index = 0; index < bars.length; index++) {
    const bar = bars[index];
    lines.push(`BAR ${index + 1}:`);
    const signatureChanges = song.timeSignatureChanges.filter((change) => change.quarterPosition > 1e-9 && Math.abs(change.quarterPosition - bar.quarterStart) < 1e-8);
    for (const change of signatureChanges) lines.push(`SIG: ${change.numerator}/${change.denominator}`);
    const tempoChanges = song.tempoChanges.filter((change) => change.quarterPosition > 1e-9 && barIndexAt(bars, change.quarterPosition) === index);
    for (const change of tempoChanges) {
      const position = change.quarterPosition - bar.quarterStart + 1;
      lines.push(`BPM${Math.abs(position - 1) < 1e-9 ? "" : ` @${decimal(position)}`}: ${metadataNumber(change.bpm)}`);
    }
    const keyChanges = song.keyChanges.filter((change) => change.quarterPosition > 1e-9 && barIndexAt(bars, change.quarterPosition) === index);
    for (const change of keyChanges) {
      const position = change.quarterPosition - bar.quarterStart + 1;
      lines.push(`KEY${Math.abs(position - 1) < 1e-9 ? "" : ` @${decimal(position)}`}: ${change.key}`);
    }
    for (const harmony of song.harmonies.filter((item) => item.bar === bar.number)) {
      lines.push(`HARMONY${Math.abs(harmony.position - 1) < 1e-9 ? "" : ` @${decimal(harmony.position)}`}: ${quoted(harmony.label)}`);
    }
    const trackEvents = eventsByBar.get(index);
    if (!trackEvents) continue;
    for (const [trackId, events] of [...trackEvents.entries()].sort((a, b) => (trackOrder.get(a[0]) ?? 0) - (trackOrder.get(b[0]) ?? 0))) {
      lines.push(`${trackId}:`);
      events.sort((a, b) => a.quarterPosition - b.quarterPosition || a.order - b.order || a.kind.localeCompare(b.kind));
      for (const event of events) {
        const position = decimal(event.quarterPosition - bar.quarterStart + 1);
        if (event.kind === "cc") lines.push(`- @${position} CC ${event.source?.controller} ${event.source?.value}`);
        else if (event.kind === "bend") lines.push(`- @${position} BEND ${event.source?.value}`);
        else if (event.kind === "program") lines.push(`- @${position} PROGRAM ${event.source?.program}`);
        else if (event.kind === "marker") lines.push(`- @${position} MARK ${quoted(event.source?.label ?? "")}`);
        else if (event.kind === "group" && event.group) {
          const group = event.group;
          const params = [`dyn=${group.velocity}`];
          if (group.articulation) params.push(`art=${group.articulation}`);
          if (group.voice > 1) params.push(`voice=${group.voice}`);
          if (event.tieNext) params.push("tie=next");
          const names = group.kind === "drum" ? group.pitches.map(drumName) : group.pitches.map((pitch) => pitchName(pitch, group.cents, bar.key || initialKey));
          const body = group.kind === "drum" ? `DRUM ${names.length > 1 ? `[${names.join(",")}]` : names[0]}` : names.length > 1 ? `CHORD [${names.join(",")}]` : `NOTE ${names[0]}`;
          lines.push(`- @${position} ${body} ${decimal(event.quarterDuration)} ${params.join(" ")}`);
        }
      }
    }
  }
  return formatLMNL(lines.join("\n"));
}

// src/midi.ts
var import_midi = __toESM(require_Midi(), 1);
var import_midi_file = __toESM(require_midi_file(), 1);
var COLORS2 = ["#7c6ff2", "#42d392", "#f6c85f", "#ff7a90", "#56b4e9", "#c084fc", "#e78ac3", "#a6d854"];
var PITCHED_CHANNELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
var MUSICAL_CONTROLLERS = /* @__PURE__ */ new Set([0, 1, 2, 5, 6, 7, 10, 11, 32, 38, 64, 65, 66, 67, 71, 72, 73, 74, 75, 76, 77, 78, 84, 91, 93, 98, 99, 100, 101]);
function splitTrackMetadata(data, toneTrackCount) {
  const split = [];
  let globalOrder = 0;
  data.tracks.forEach((source, sourceTrackIndex) => {
    const defaultTrack = split.length;
    const trackMap = /* @__PURE__ */ new Map();
    const currentProgram = Array(16).fill(0);
    let ticks = 0, port = 0, sourceName = "";
    for (const event of source) {
      ticks += event.deltaTime;
      if (event.type === "portPrefix") port = event.port;
      if (event.type === "trackName") sourceName = event.text;
      let target = defaultTrack;
      if ("channel" in event && typeof event.channel === "number") {
        if (event.type === "programChange") currentProgram[event.channel] = event.programNumber;
        const key = `${currentProgram[event.channel]} ${event.channel}`;
        if (!trackMap.has(key)) trackMap.set(key, defaultTrack + trackMap.size);
        target = trackMap.get(key);
      }
      if (!split[target]) split[target] = { sourceTrackIndex, port, name: "", programChanges: [] };
      const metadata = split[target];
      if (event.type === "trackName") metadata.name = event.text;
      if ("channel" in event && typeof event.channel === "number") {
        metadata.channel ??= event.channel;
        metadata.port = port;
        if (event.type === "programChange") metadata.programChanges.push({ ticks, program: event.programNumber, order: globalOrder });
      }
      globalOrder++;
    }
    for (let index = defaultTrack; index < split.length; index++) split[index].name ||= sourceName;
  });
  if (data.header.format === 1 && split.length === toneTrackCount + 1) split.shift();
  return split;
}
function uniqueTrackId(name, used) {
  const base = cleanIdentifierText(name, " ").replace(/\s+/g, " ").trim() || "Track";
  let candidate = base, suffix = 2;
  while (used.has(candidate)) candidate = `${base} ${suffix++}`;
  used.add(candidate);
  return candidate;
}
function decodeMidiText(value = "") {
  const clean = [...value].filter((character) => {
    const code = character.charCodeAt(0);
    return code > 31 && code !== 127;
  }).join("").trim();
  if (!clean || [...clean].some((character) => character.charCodeAt(0) > 255)) return clean;
  try {
    const decoded = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from([...clean].map((character) => character.charCodeAt(0))));
    return [...decoded].some((character) => character.charCodeAt(0) > 127) ? decoded.trim() : clean;
  } catch {
    return clean;
  }
}
function titleCaseInstrument(name = "") {
  return name.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}
function usefulTrackName(name, instrument, program) {
  const decoded = decodeMidiText(name);
  const generic = !decoded || /^(?:midi out(?:\s*#?\d+)?|integra-?\d+|track\s*\d*)$/i.test(decoded);
  return generic ? titleCaseInstrument(instrument) || `Program ${program}` : decoded;
}
function hasMusicalContent(track) {
  if (track.notes.length) return true;
  if (track.pitchBends.some((bend) => Math.abs(bend.value) > 1e-8)) return true;
  return Object.values(track.controlChanges).some((changes) => {
    if (!changes?.length) return false;
    return new Set(changes.map((change) => Math.round(change.value * 127))).size > 1;
  });
}
function isPercussionTrack(track, name, declaredName) {
  const explicitPercussionName = /\b(?:drums?|drumkit|percussion|tambourine|shaker)\b/i;
  const percussionName = /\b(?:drums?|drumkit|percussion|tambourine|cymbals?|shaker)\b/i;
  if (track.channel !== 9) return explicitPercussionName.test(declaredName);
  if (percussionName.test(name)) return true;
  return !/(?:string|piano|guitar|bass|violin|fiddle|cello|flute|lead|sax|choir|organ|harp|brass|synth|pad)/i.test(name);
}
function generalMidiFallbackProgram(name, sourceProgram, percussion) {
  if (percussion) return 0;
  if (/hard\s+guitar/i.test(name)) return 29;
  if (/guitar/i.test(name)) return 24;
  if (/syn\s*strings?/i.test(name)) return 50;
  if (/syn\s*bass/i.test(name)) return 38;
  if (/fiddle/i.test(name)) return 110;
  if (/violin/i.test(name)) return 40;
  if (/\bWW\b|woodwind/i.test(name)) return 73;
  if (/\bE\s*Bass\b/i.test(name)) return 35;
  return sourceProgram;
}
function inferKey(tracks, ppq) {
  const histogram = Array(12).fill(0);
  tracks.filter((track) => track.channel !== 9).forEach((track) => track.notes.forEach((note) => {
    histogram[note.midi % 12] += Math.min(note.durationTicks, ppq * 4);
  }));
  if (!histogram.some(Boolean)) return "C_major";
  const majorProfile = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
  const minorProfile = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
  const majorNames = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
  const minorNames = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
  let best = { key: "C_major", score: -Infinity };
  for (let root = 0; root < 12; root++) {
    const major = histogram.reduce((sum, value, pitch) => sum + value * majorProfile[(pitch - root + 12) % 12], 0);
    const minor = histogram.reduce((sum, value, pitch) => sum + value * minorProfile[(pitch - root + 12) % 12], 0);
    if (major > best.score) best = { key: `${majorNames[root]}_major`, score: major };
    if (minor > best.score) best = { key: `${minorNames[root]}_minor`, score: minor };
  }
  return best.key;
}
function buildBarMap(quarterLength, signatures, tempos, keys) {
  const bars = [];
  let start = 0, number = 1;
  while (start < Math.max(quarterLength, 1e-4) && number < 1e5) {
    const signature = [...signatures].reverse().find((item) => item.quarterPosition <= start + 1e-8) ?? signatures[0];
    const tempo = [...tempos].reverse().find((item) => item.quarterPosition <= start + 1e-8) ?? tempos[0];
    const key = [...keys].reverse().find((item) => item.quarterPosition <= start + 1e-8) ?? keys[0];
    const nominalLength = signature.numerator * 4 / signature.denominator;
    const nextSignature = signatures.find((item) => item.quarterPosition > start + 1e-8 && item.quarterPosition < start + nominalLength - 1e-8);
    const length = nextSignature ? nextSignature.quarterPosition - start : nominalLength;
    bars.push({ number, quarterStart: start, quarterLength: length, bpm: tempo.bpm, signature: [signature.numerator, signature.denominator], key: key.key, line: 0 });
    start += length;
    number++;
  }
  return bars;
}
function importMidi(buffer, filename) {
  const midi = new import_midi.Midi(buffer);
  const rawMidi = (0, import_midi_file.parseMidi)(new Uint8Array(buffer));
  const splitMetadata = splitTrackMetadata(rawMidi, midi.tracks.length);
  const hasExplicitPorts = rawMidi.tracks.some((track) => track.some((event) => event.type === "portPrefix"));
  const usesSd80Banks = /sd-?80/i.test(`${filename} ${midi.name}`) || rawMidi.tracks.some((track) => track.some(
    (event) => (event.type === "sysEx" || event.type === "endSysEx") && event.data[0] === 65 && event.data[3] === 72
  ));
  const ppq = midi.header.ppq;
  const firstHeaderTick = Math.min(
    ...midi.header.tempos.map((item) => item.ticks),
    ...midi.header.timeSignatures.map((item) => item.ticks),
    ...midi.header.keySignatures.map((item) => item.ticks),
    Infinity
  );
  const headerOffsetTicks = firstHeaderTick > 0 && firstHeaderTick <= ppq / 8 ? firstHeaderTick : 0;
  const headerQuarter = (ticks) => Math.max(0, ticks - headerOffsetTicks) / ppq;
  const usedIds = /* @__PURE__ */ new Set();
  const toneTracks = midi.tracks.map((source, sourceIndex) => ({ source, sourceIndex, metadata: splitMetadata[sourceIndex] }));
  const sourceTracks = toneTracks.filter((pair) => hasMusicalContent(pair.source));
  const trackPairs = sourceTracks.map(({ source, sourceIndex, metadata }, index) => {
    const metadataName = metadata?.name && (hasExplicitPorts || /^[AB]\s*:/i.test(metadata.name)) ? metadata.name : source.name;
    const sourceName = usefulTrackName(metadataName, source.instrument.name, source.instrument.number);
    const inferredPort = !hasExplicitPorts && /^B\s*:/i.test(sourceName) ? 1 : 0;
    const port = Math.max(0, Math.min(15, hasExplicitPorts ? metadata?.port ?? 0 : inferredPort));
    const physicalChannel = metadata?.channel ?? source.channel;
    const type = isPercussionTrack(source, sourceName, metadata?.name || source.name) ? "percussion" : "pitched";
    const track = {
      id: uniqueTrackId(sourceName || `Track ${index + 1}`, usedIds),
      type,
      program: usesSd80Banks ? generalMidiFallbackProgram(sourceName, source.instrument.number, type === "percussion") : source.instrument.number,
      channel: physicalChannel + 1 + port * 16,
      color: COLORS2[index % COLORS2.length]
    };
    return { source, track, index, sourceIndex, metadata, sourceName };
  });
  const tracks = trackPairs.map((pair) => pair.track);
  const events = [];
  trackPairs.forEach(({ source, track, index, metadata, sourceName }) => {
    source.notes.forEach((note, noteIndex) => events.push({
      id: `m-${index}-n-${noteIndex}`,
      type: track.type === "percussion" ? "drum" : "note",
      sourceKind: track.type === "percussion" ? "DRUM" : "NOTE",
      trackId: track.id,
      quarterPosition: note.ticks / ppq,
      quarterDuration: Math.max(1, note.durationTicks) / ppq,
      pitch: note.midi,
      velocity: Math.max(1, Math.round(note.velocity * 127)),
      channel: track.channel,
      line: 0,
      bar: 0
    }));
    Object.entries(source.controlChanges).forEach(([controller, changes]) => changes?.forEach((change, changeIndex) => events.push({
      id: `m-${index}-c-${controller}-${changeIndex}`,
      type: "cc",
      sourceKind: "CC",
      trackId: track.id,
      quarterPosition: change.ticks / ppq,
      quarterDuration: 0,
      pitch: 0,
      velocity: 0,
      controller: Number(controller),
      value: usesSd80Banks && (controller === "0" || controller === "32") ? 0 : Math.round(change.value * 127),
      channel: track.channel,
      line: 0,
      bar: 0
    })));
    source.pitchBends.forEach((bend, bendIndex) => events.push({
      id: `m-${index}-b-${bendIndex}`,
      type: "bend",
      sourceKind: "BEND",
      trackId: track.id,
      quarterPosition: bend.ticks / ppq,
      quarterDuration: 0,
      pitch: 0,
      velocity: 0,
      value: Math.max(-8192, Math.min(8191, Math.round(bend.value * 8192))),
      channel: track.channel,
      line: 0,
      bar: 0
    }));
    metadata?.programChanges.forEach((change, changeIndex) => events.push({
      id: `m-${index}-p-${changeIndex}`,
      type: "program",
      sourceKind: "PROGRAM",
      trackId: track.id,
      quarterPosition: change.ticks / ppq,
      quarterDuration: 0,
      pitch: 0,
      velocity: 0,
      program: usesSd80Banks ? generalMidiFallbackProgram(sourceName, change.program, track.type === "percussion") : change.program,
      channel: track.channel,
      line: change.order + 1,
      bar: 0
    }));
  });
  const retainedSourceIndices = new Set(trackPairs.map((pair) => pair.sourceIndex));
  toneTracks.filter((pair) => !retainedSourceIndices.has(pair.sourceIndex)).forEach(({ source, sourceIndex, metadata }) => {
    const declaredName = metadata?.name || source.name;
    const inferredPort = !hasExplicitPorts && /^B\s*:/i.test(declaredName) ? 1 : 0;
    const port = Math.max(0, Math.min(15, hasExplicitPorts ? metadata?.port ?? 0 : inferredPort));
    const channel = (metadata?.channel ?? source.channel) + 1 + port * 16;
    const target = trackPairs.find((pair) => pair.metadata?.sourceTrackIndex === metadata?.sourceTrackIndex && pair.track.channel === channel) ?? trackPairs.find((pair) => pair.track.channel === channel);
    if (!target) return;
    Object.entries(source.controlChanges).forEach(([controller, changes]) => {
      if (!MUSICAL_CONTROLLERS.has(Number(controller))) return;
      changes?.forEach((change, changeIndex) => events.push({
        id: `m-${sourceIndex}-mc-${controller}-${changeIndex}`,
        type: "cc",
        sourceKind: "CC",
        trackId: target.track.id,
        quarterPosition: change.ticks / ppq,
        quarterDuration: 0,
        pitch: 0,
        velocity: 0,
        controller: Number(controller),
        value: usesSd80Banks && (controller === "0" || controller === "32") ? 0 : Math.round(change.value * 127),
        channel: target.track.channel,
        line: 0,
        bar: 0
      }));
    });
  });
  const fallbackBpm = midi.header.tempos[0]?.bpm || 120;
  const tempoChanges = normalizeTempoMap(midi.header.tempos.map((tempo, index) => ({ quarterPosition: headerQuarter(tempo.ticks), bpm: tempo.bpm, bar: 0, line: index })), fallbackBpm);
  const signatureSource = midi.header.timeSignatures.length ? midi.header.timeSignatures : [{ ticks: 0, timeSignature: [4, 4] }];
  const timeSignatureChanges = signatureSource.map((signature, index) => ({ quarterPosition: headerQuarter(signature.ticks), numerator: signature.timeSignature[0], denominator: signature.timeSignature[1], bar: 0, line: index }));
  if (timeSignatureChanges[0].quarterPosition > 0) timeSignatureChanges.unshift({ quarterPosition: 0, numerator: 4, denominator: 4, bar: 0, line: -1 });
  const inferredKey = inferKey(sourceTracks.map((pair) => pair.source), ppq);
  const [inferredName, inferredScale = "major"] = inferredKey.split("_");
  const keyChanges = (midi.header.keySignatures.length ? midi.header.keySignatures : [{ ticks: 0, key: inferredName, scale: inferredScale }]).map((key, index) => ({ quarterPosition: headerQuarter(key.ticks), key: `${key.key}_${key.scale}`, bar: 0, line: index }));
  if (keyChanges[0].quarterPosition > 0) keyChanges.unshift({ quarterPosition: 0, key: inferredKey, bar: 0, line: -1 });
  const notesEnd = events.reduce((maximum, event) => Math.max(maximum, event.quarterPosition + event.quarterDuration), 0);
  const metaEnd = Math.max(0, ...midi.header.meta.map((meta) => headerQuarter(meta.ticks)), ...tempoChanges.map((item) => item.quarterPosition), ...timeSignatureChanges.map((item) => item.quarterPosition));
  const quarterLength = Math.max(notesEnd, metaEnd);
  const barMap = buildBarMap(quarterLength, timeSignatureChanges, tempoChanges, keyChanges);
  const fallbackTrack = tracks[0]?.id ?? "";
  midi.header.meta.filter((meta) => ["marker", "cuePoint", "text"].includes(meta.type) && meta.text !== "LMNL_END").forEach((meta, index) => events.push({
    id: `m-meta-${index}`,
    type: "marker",
    sourceKind: "MARK",
    trackId: fallbackTrack,
    quarterPosition: headerQuarter(meta.ticks),
    quarterDuration: 0,
    pitch: 0,
    velocity: 0,
    line: 0,
    bar: barAtQuarter(barMap, headerQuarter(meta.ticks))?.number ?? 1,
    label: decodeMidiText(meta.text)
  }));
  events.forEach((event) => {
    event.bar = barAtQuarter(barMap, event.quarterPosition)?.number ?? 1;
  });
  tempoChanges.forEach((change) => {
    change.bar = barAtQuarter(barMap, change.quarterPosition)?.number ?? 1;
  });
  timeSignatureChanges.forEach((change) => {
    change.bar = barAtQuarter(barMap, change.quarterPosition)?.number ?? 1;
  });
  keyChanges.forEach((change) => {
    change.bar = barAtQuarter(barMap, change.quarterPosition)?.number ?? 1;
  });
  const firstSignature = timeSignatureChanges[0];
  const fileTitle = filename.replace(/\.midi?$/i, "");
  const embeddedTitle = decodeMidiText(midi.name);
  const title = embeddedTitle && (embeddedTitle.length >= Math.max(3, fileTitle.length / 2) || /^(?:round[ -]?trip|untitled|midi)$/i.test(fileTitle)) ? embeddedTitle : fileTitle;
  return {
    title,
    bpm: fallbackBpm,
    key: keyChanges[0].key,
    signature: [firstSignature.numerator, firstSignature.denominator],
    tracks,
    events: events.sort((a, b) => a.quarterPosition - b.quarterPosition || a.trackId.localeCompare(b.trackId)),
    harmonies: [],
    tempoChanges,
    timeSignatureChanges,
    keyChanges,
    barMap,
    bars: barMap.length,
    quarterLength,
    issues: [],
    source: "midi"
  };
}
function deduplicateAtPosition(items) {
  const output = [];
  for (const item of [...items].sort((a, b) => a.quarterPosition - b.quarterPosition)) {
    if (output.at(-1)?.quarterPosition === item.quarterPosition) output[output.length - 1] = item;
    else output.push(item);
  }
  return output;
}
function logicalChannel(track, fallbackIndex) {
  if (track.channel) return Math.max(1, Math.min(256, track.channel));
  if (track.type === "percussion") return 10;
  return PITCHED_CHANNELS[fallbackIndex % PITCHED_CHANNELS.length] + 1;
}
function assignExportChannels(song) {
  const requested = new Map(song.tracks.map((track, index) => [track.id, logicalChannel(track, index)]));
  const reserved = new Set(requested.values());
  const dynamicChannels = new Set(song.events.filter((event) => event.type === "program").map((event) => requested.get(event.trackId) ?? 1));
  const staticPrograms = /* @__PURE__ */ new Map();
  const assigned = /* @__PURE__ */ new Map();
  const hasNotes = new Set(song.events.filter((event) => event.type === "note" || event.type === "drum").map((event) => event.trackId));
  const findFree = (preferredPort) => {
    for (let local = 1; local <= 16; local++) {
      const candidate = preferredPort * 16 + local;
      if (local !== 10 && candidate <= 256 && !reserved.has(candidate)) return candidate;
    }
    for (let candidate = 1; candidate <= 256; candidate++) {
      if ((candidate - 1) % 16 !== 9 && !reserved.has(candidate)) return candidate;
    }
    return 1;
  };
  song.tracks.forEach((track) => {
    const desired = requested.get(track.id) ?? 1;
    const port = Math.floor((desired - 1) / 16);
    if (track.type === "percussion") {
      assigned.set(track.id, port * 16 + 10);
      return;
    }
    let channel = desired;
    if ((channel - 1) % 16 === 9) channel = findFree(port);
    if (hasNotes.has(track.id) && !dynamicChannels.has(desired)) {
      const existing = staticPrograms.get(channel);
      if (existing !== void 0 && existing !== track.program) channel = findFree(port);
      staticPrograms.set(channel, track.program);
    }
    reserved.add(channel);
    assigned.set(track.id, channel);
  });
  return assigned;
}
function rewriteTrackEvents(track, additions) {
  let tick = 0;
  let endTick = 0;
  const events = [];
  track.forEach((event, order) => {
    tick += event.deltaTime;
    if (event.type === "endOfTrack") {
      endTick = tick;
      return;
    }
    if (event.type === "programChange" || event.type === "portPrefix") return;
    const priority = event.type === "trackName" ? -50 : event.type === "controller" && (event.controllerType === 0 || event.controllerType === 32) ? 0 : event.type === "noteOff" ? 15 : event.type === "noteOn" ? 20 : 10;
    events.push({ tick, priority, order, event });
  });
  events.push(...additions);
  endTick = Math.max(endTick, ...events.map((item) => item.tick), 0);
  events.push({ tick: endTick, priority: 1e3, order: Number.MAX_SAFE_INTEGER, event: { deltaTime: 0, type: "endOfTrack" } });
  events.sort((a, b) => a.tick - b.tick || a.priority - b.priority || a.order - b.order);
  let previous = 0;
  return events.map((item) => {
    const deltaTime = item.tick - previous;
    previous = item.tick;
    return { ...item.event, deltaTime };
  });
}
function exportMidi(song) {
  const midi = new import_midi.Midi();
  const ppq = midi.header.ppq;
  midi.header.name = song.title;
  midi.header.tempos = deduplicateAtPosition(song.tempoChanges).map((change) => ({ ticks: Math.round(change.quarterPosition * ppq), bpm: change.bpm }));
  midi.header.timeSignatures = deduplicateAtPosition(song.timeSignatureChanges).map((change) => ({ ticks: Math.round(change.quarterPosition * ppq), timeSignature: [change.numerator, change.denominator] }));
  midi.header.keySignatures = deduplicateAtPosition(song.keyChanges).map((change) => {
    const [key, scale = "major"] = change.key.split("_");
    return { ticks: Math.round(change.quarterPosition * ppq), key, scale };
  });
  midi.header.meta = [
    ...song.events.filter((event) => event.type === "marker").map((event) => ({ ticks: Math.round(event.quarterPosition * ppq), type: "marker", text: event.label || "" })),
    { ticks: Math.round(song.quarterLength * ppq), type: "cuePoint", text: "LMNL_END" }
  ];
  midi.header.update();
  const assignedChannels = assignExportChannels(song);
  const requestedChannels = new Map(song.tracks.map((track, index) => [track.id, logicalChannel(track, index)]));
  const dynamicChannels = new Set(song.events.filter((event) => event.type === "program").map((event) => requestedChannels.get(event.trackId) ?? 1));
  song.tracks.forEach((source) => {
    const track = midi.addTrack();
    track.name = source.id;
    const logical = assignedChannels.get(source.id) ?? 1;
    track.channel = source.type === "percussion" ? 9 : (logical - 1) % 16;
    track.instrument.number = source.program;
    song.events.filter((event) => event.trackId === source.id).forEach((event) => {
      const ticks = Math.round(event.quarterPosition * ppq);
      if (event.type === "note" || event.type === "drum") {
        track.addNote({ midi: event.pitch, ticks, durationTicks: Math.max(1, Math.round(event.quarterDuration * ppq)), velocity: event.velocity / 127 });
      } else if (event.type === "cc" && event.controller !== void 0 && event.value !== void 0) {
        track.addCC({ number: event.controller, ticks, value: event.value / 127 });
      } else if (event.type === "bend" && event.value !== void 0) {
        track.addPitchBend({ ticks, value: event.value });
      }
    });
  });
  const encoded = (0, import_midi_file.parseMidi)(midi.toArray());
  encoded.tracks.forEach((track) => track.forEach((event) => {
    if (event.type === "keySignature") event.key -= 14;
  }));
  song.tracks.forEach((source, index) => {
    const encodedTrack = encoded.tracks[index + 1];
    if (!encodedTrack) return;
    const logical = assignedChannels.get(source.id) ?? 1;
    const physical = source.type === "percussion" ? 9 : (logical - 1) % 16;
    const port = Math.floor((logical - 1) / 16);
    const requested = requestedChannels.get(source.id) ?? 1;
    const additions = [{
      tick: 0,
      priority: -100,
      order: -2,
      event: { deltaTime: 0, type: "portPrefix", port }
    }];
    const programEvents = song.events.filter((event) => event.type === "program" && event.trackId === source.id);
    const hasSound = song.events.some((event) => (event.type === "note" || event.type === "drum") && event.trackId === source.id);
    if (hasSound && !dynamicChannels.has(requested)) additions.push({
      tick: 0,
      priority: 5,
      order: -1,
      event: { deltaTime: 0, type: "programChange", channel: physical, programNumber: source.program }
    });
    programEvents.forEach((event, eventIndex) => additions.push({
      tick: Math.max(0, Math.round(event.quarterPosition * ppq)),
      priority: 5,
      order: event.line || eventIndex,
      event: { deltaTime: 0, type: "programChange", channel: physical, programNumber: event.program ?? source.program }
    }));
    encoded.tracks[index + 1] = rewriteTrackEvents(encodedTrack, additions);
  });
  return new Uint8Array((0, import_midi_file.writeMidi)(encoded));
}

// ../lmnl-skill/scripts/lmnl-entry.ts
function usage(stream = import_node_process.default.stderr) {
  stream.write(`LMNL 格式化、语法检查与 MIDI 转换器

用法：
  node lmnl.js check <文件.lmnl|-> [--json] [--warnings-as-errors]
  node lmnl.js format <文件.lmnl|-> [--write | --check]
  node lmnl.js to-midi <输入.lmnl|-> <输出.mid|-> [--warnings-as-errors]
  node lmnl.js from-midi <输入.mid> <输出.lmnl|-> [--warnings-as-errors]
  node lmnl.js help

check 检查结构、数值范围、小节时间、音轨引用、事件主体和参数。
format 只整理空行、缩进、尾随空格和文件末尾换行，不修改音乐内容。
to-midi 与 from-midi 使用 LMNL Studio 本身的转换、时间线和序列化实现。

选项：
  --json                check 输出机器可读的 JSON 诊断
  --warnings-as-errors  有警告时也返回状态 1；转换命令不写输出
  --write               将格式化结果原地写回文件；不能用于标准输入
  --check               不写文件，只检查是否已按规范格式化
`);
}
function readText(filename) {
  return filename === "-" ? import_node_fs.default.readFileSync(0, "utf8") : import_node_fs.default.readFileSync(filename, "utf8");
}
function writeText(filename, value) {
  if (filename === "-") import_node_process.default.stdout.write(value);
  else import_node_fs.default.writeFileSync(filename, value, "utf8");
}
function writeBytes(filename, value) {
  const bytes = Buffer.from(value.buffer, value.byteOffset, value.byteLength);
  if (filename === "-") import_node_fs.default.writeFileSync(1, bytes);
  else import_node_fs.default.writeFileSync(filename, bytes);
}
function formatDiagnostic(file, diagnostic) {
  const label = diagnostic.severity === "error" ? "错误" : "警告";
  const pointerLength = Math.max(1, diagnostic.endColumn - diagnostic.column + 1);
  const pointer = `${" ".repeat(Math.max(0, diagnostic.column - 1))}${"^".repeat(pointerLength)}`;
  const suggestion = diagnostic.suggestion ? `
  建议：${diagnostic.suggestion}` : "";
  return `${file}:${diagnostic.line}:${diagnostic.column}  ${label} ${diagnostic.code}：${diagnostic.message}
  ${diagnostic.line} | ${diagnostic.source}
    | ${pointer}${suggestion}`;
}
function printValidation(filename, source, json) {
  const result = validateLMNL(source);
  if (json) {
    import_node_process.default.stdout.write(`${JSON.stringify({ file: filename, ...result }, null, 2)}
`);
  } else {
    const displayName = filename === "-" ? "<stdin>" : import_node_path.default.basename(filename);
    if (result.diagnostics.length) import_node_process.default.stdout.write(`${result.diagnostics.map((item) => formatDiagnostic(displayName, item)).join("\n\n")}
`);
    import_node_process.default.stdout.write(`
${result.valid ? "检查通过" : "检查失败"}：${result.summary.errors} 个错误，${result.summary.warnings} 个警告；${result.summary.bars} 个小节，${result.summary.tracks} 条音轨，${result.summary.events} 个事件。
`);
  }
  return result;
}
function conversionFailure(filename, source, warningsAsErrors) {
  const result = validateLMNL(source);
  if (!result.summary.errors && !(warningsAsErrors && result.summary.warnings)) return null;
  const displayName = filename === "-" ? "<stdin>" : import_node_path.default.basename(filename);
  if (result.diagnostics.length) import_node_process.default.stderr.write(`${result.diagnostics.map((item) => formatDiagnostic(displayName, item)).join("\n\n")}
`);
  import_node_process.default.stderr.write(`
拒绝转换：${result.summary.errors} 个错误，${result.summary.warnings} 个警告。请先修复以上问题。
`);
  return 1;
}
function parseArguments(argv) {
  const command = argv[0];
  const options = new Set(argv.slice(1).filter((arg) => arg.startsWith("--")));
  const files = argv.slice(1).filter((arg) => !arg.startsWith("--"));
  return { command, options, files };
}
function main(argv = import_node_process.default.argv.slice(2)) {
  const { command, options, files } = parseArguments(argv);
  if (!command || command === "help" || command === "--help" || command === "-h") {
    usage(command ? import_node_process.default.stdout : import_node_process.default.stderr);
    return command ? 0 : 2;
  }
  const aliases = { midi: "to-midi", "midi-to-lmnl": "from-midi", "lmnl-to-midi": "to-midi" };
  const operation = aliases[command] ?? command;
  const allowed = {
    check: /* @__PURE__ */ new Set(["--json", "--warnings-as-errors"]),
    format: /* @__PURE__ */ new Set(["--write", "--check"]),
    "to-midi": /* @__PURE__ */ new Set(["--warnings-as-errors"]),
    "from-midi": /* @__PURE__ */ new Set(["--warnings-as-errors"])
  };
  if (!allowed[operation]) {
    import_node_process.default.stderr.write(`未知命令“${command}”。

`);
    usage();
    return 2;
  }
  const unknown = [...options].filter((option) => !allowed[operation].has(option));
  const expectedFiles = operation === "check" || operation === "format" ? 1 : 2;
  if (unknown.length || files.length !== expectedFiles || operation === "format" && options.has("--write") && options.has("--check")) {
    if (unknown.length) import_node_process.default.stderr.write(`不支持的选项：${unknown.join(" ")}

`);
    else import_node_process.default.stderr.write("参数组合无效。\n\n");
    usage();
    return 2;
  }
  try {
    if (operation === "check") {
      const source2 = readText(files[0]);
      const result = printValidation(files[0], source2, options.has("--json"));
      return result.summary.errors > 0 || options.has("--warnings-as-errors") && result.summary.warnings > 0 ? 1 : 0;
    }
    if (operation === "format") {
      const filename = files[0];
      if (options.has("--write") && filename === "-") {
        import_node_process.default.stderr.write("--write 不能用于标准输入；请提供实际文件路径。\n");
        return 2;
      }
      const source2 = readText(filename);
      const formatted = formatLMNL(source2);
      if (options.has("--check")) {
        if (formatted === source2) {
          import_node_process.default.stdout.write(`${filename === "-" ? "<stdin>" : import_node_path.default.basename(filename)}：格式正确。
`);
          return 0;
        }
        import_node_process.default.stderr.write(`${filename === "-" ? "<stdin>" : import_node_path.default.basename(filename)}：需要格式化；运行 format ${filename}${filename === "-" ? "" : " --write"}。
`);
        return 1;
      }
      if (options.has("--write")) {
        if (formatted !== source2) import_node_fs.default.writeFileSync(filename, formatted, "utf8");
        import_node_process.default.stdout.write(`${import_node_path.default.basename(filename)}：${formatted === source2 ? "格式未变化" : "已格式化并写回"}。
`);
      } else import_node_process.default.stdout.write(formatted);
      return 0;
    }
    if (operation === "to-midi") {
      const [input2, output2] = files;
      if (input2 === "-" && output2 === "-") {
        import_node_process.default.stderr.write("输入和输出不能同时使用标准流；请至少为其中一项提供文件路径。\n");
        return 2;
      }
      const source2 = readText(input2);
      const failed2 = conversionFailure(input2, source2, options.has("--warnings-as-errors"));
      if (failed2 !== null) return failed2;
      const song2 = parseLMNL(source2);
      const bytes2 = exportMidi(song2);
      writeBytes(output2, bytes2);
      if (output2 !== "-") import_node_process.default.stdout.write(`${import_node_path.default.basename(input2 === "-" ? "stdin.lmnl" : input2)} → ${import_node_path.default.basename(output2)}：已写入 ${bytes2.byteLength} 字节。
`);
      return 0;
    }
    const [input, output] = files;
    if (input === "-") {
      import_node_process.default.stderr.write("from-midi 需要实际输入文件路径；MIDI 没有合适的内嵌标题时，工具会使用文件名。输出可以使用 -。\n");
      return 2;
    }
    const bytes = import_node_fs.default.readFileSync(input);
    const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const song = importMidi(arrayBuffer, import_node_path.default.basename(input));
    const source = serializeLMNL(song);
    const failed = conversionFailure(output, source, options.has("--warnings-as-errors"));
    if (failed !== null) return failed;
    writeText(output, source);
    if (output !== "-") import_node_process.default.stdout.write(`${import_node_path.default.basename(input)} → ${import_node_path.default.basename(output)}：${song.bars} 个小节，${song.tracks.length} 条音轨，${song.events.length} 个事件。
`);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    import_node_process.default.stderr.write(`无法执行 ${operation}：${message}
`);
    return 2;
  }
}
if (require.main === module) import_node_process.default.exitCode = main();
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  exportMidi,
  formatLMNL,
  importMidi,
  parseLMNL,
  serializeLMNL,
  validateLMNL
});
