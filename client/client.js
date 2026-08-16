window.__ModuleLoader__.load({
	id: "dsh-voice-by-edge",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		const h = react.createElement;
		//#region styles
		/**
		* One injected stylesheet for the whole plugin. Class names are prefixed
		* `vp-` and reuse the DSH theme CSS variables (with neutral fallbacks) so
		* the controls blend into both light and dark themes.
		*/
		const CSS_ID = "dsh-voice-by-edge/styles";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=\"" + CSS_ID + "\"]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-voice-by-edge";
			tag.dataset.pluginCss = CSS_ID;
			tag.textContent = [
				".vp-toggle{display:inline-flex;align-items:center;justify-content:center;gap:5px;height:26px;min-width:26px;padding:0 8px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-tertiary,#8b98a5);cursor:pointer;font-size:13px;line-height:1}",
				".vp-toggle:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.14));color:var(--dsw-alias-label-secondary,#b7c1cc)}",
				".vp-toggle-on{color:var(--dsw-alias-state-business-primary,#4d9fff)!important;background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d9fff) 12%,transparent)}",
				".vp-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 2px;font-size:12px;color:var(--dsw-alias-label-secondary,#8b98a5)}",
				".vp-chip{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px;border:1px solid var(--dsw-alias-border-l2,#2f3a45);border-radius:999px;background:var(--dsw-alias-bg-layer-1,#171e26);color:var(--dsw-alias-label-secondary,#8b98a5);cursor:pointer;font-size:12px;line-height:1}",
				".vp-chip:hover{border-color:var(--dsw-alias-border-l3,#3d4a58)}",
				".vp-chip-on{color:var(--dsw-alias-state-business-primary,#4d9fff);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d9fff) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4d9fff) 10%,transparent)}",
				".vp-chip-danger{color:var(--dsw-alias-state-error-primary,#f87171);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#f87171) 55%,transparent)}",
				".vp-select{height:24px;padding:0 6px;border:1px solid var(--dsw-alias-border-l2,#2f3a45);border-radius:8px;background:var(--dsw-alias-bg-layer-1,#171e26);color:var(--dsw-alias-label-primary,#e7e9ea);font-size:12px;outline:none}",
				".vp-status{display:inline-flex;align-items:center;gap:5px;margin-left:auto;font-size:12px;white-space:nowrap}",
				".vp-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-success-primary,#00ba7c);flex:none}",
				".vp-dot-busy{background:var(--dsw-alias-state-business-primary,#4d9fff);animation:vp-pulse 1.1s ease-in-out infinite}",
				".vp-dot-listening{background:var(--dsw-alias-state-error-primary,#f87171);animation:vp-pulse .7s ease-in-out infinite}",
				"@keyframes vp-pulse{0%,100%{opacity:1}50%{opacity:.25}}",
				".vp-read{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-tertiary,#8b98a5);cursor:pointer;font-size:13px;line-height:1;padding:0}",
				".vp-read:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.14));color:var(--dsw-alias-label-primary,#e7e9ea)}",
				".vp-read-active{color:var(--dsw-alias-state-business-primary,#4d9fff)}"
			].join("");
			document.head.appendChild(tag);
		}
		//#endregion
		//#region locales
		const NS = "voice-by-edge";
		/** Simplified Chinese dictionary (key-set source of truth). */
		const zh = {
			"toggle.on.title": "关闭语音交流模式",
			"toggle.off.title": "开启语音交流模式（中英文朗读 + 语音输入）",
			"bar.label": "语音交流",
			"bar.status.idle": "语音交流已开启",
			"bar.status.speaking": "朗读中…",
			"bar.status.listening": "聆听中…",
			"bar.status.unsupported": "当前浏览器不支持语音功能",
			"bar.lang.label": "练习语言",
			"bar.lang.en": "English 英文",
			"bar.lang.zh": "中文",
			"bar.lang.auto": "自动跟随",
			"bar.mic.start": "开始语音输入",
			"bar.mic.stop": "停止语音输入",
			"bar.mic.error": "语音输入出错",
			"bar.err.unsupported": "当前浏览器不支持语音输入，请使用 Chrome 或 Edge",
			"bar.err.notAllowed": "麦克风权限被拒绝：请点击地址栏左侧🔒图标，允许此站点使用麦克风后重试",
			"bar.err.noDevice": "未检测到可用的麦克风设备：请确认麦克风已连接并在 Windows 设置（设置 → 系统 → 声音 → 输入）中启用，然后重试",
			"bar.err.service": "语音识别服务不可用：Chrome 的语音识别需要能访问 Google 服务，若网络受限请改用 Edge 浏览器",
			"bar.err.noSpeech": "没有听到声音，请靠近麦克风再试一次",
			"bar.autoRead": "自动朗读",
			"bar.echo": "跟读回放",
			"bar.autoSend": "自动发送",
			"bar.continuous": "持续聆听（免手动）",
			"bar.rate": "语速",
			"bar.stop": "停止朗读",
			"read.title": "朗读这条回复",
			"read.title.active": "停止朗读",
			"read.unsupported": "当前浏览器不支持语音朗读",
			"sync.error": "模式状态同步失败（服务端不可用）"
		};
		/** English dictionary, complete against the zh key set. */
		const en = {
			"toggle.on.title": "Turn off voice practice mode",
			"toggle.off.title": "Turn on voice practice mode (read-aloud + voice input)",
			"bar.label": "Voice Practice",
			"bar.status.idle": "Voice practice on",
			"bar.status.speaking": "Speaking…",
			"bar.status.listening": "Listening…",
			"bar.status.unsupported": "Speech not supported in this browser",
			"bar.lang.label": "Practice language",
			"bar.lang.en": "English",
			"bar.lang.zh": "中文 (Chinese)",
			"bar.lang.auto": "Auto follow",
			"bar.mic.start": "Start voice input",
			"bar.mic.stop": "Stop voice input",
			"bar.mic.error": "Speech input error",
			"bar.err.unsupported": "Speech input is not supported in this browser — use Chrome or Edge",
			"bar.err.notAllowed": "Microphone permission denied: click the 🔒 icon in the address bar and allow this site to use the microphone",
			"bar.err.noDevice": "No usable microphone was detected: check that a mic is connected and enabled in Windows Settings (Settings → System → Sound → Input), then retry",
			"bar.err.service": "Speech recognition service unavailable: Chrome's recognizer needs access to Google services — try Edge if your network blocks it",
			"bar.err.noSpeech": "No speech detected — move closer to the microphone and try again",
			"bar.autoRead": "Auto read-aloud",
			"bar.echo": "Echo my message",
			"bar.autoSend": "Auto send",
			"bar.continuous": "Continuous listening (hands-free)",
			"bar.rate": "Rate",
			"bar.stop": "Stop speaking",
			"read.title": "Read this reply aloud",
			"read.title.active": "Stop speaking",
			"read.unsupported": "Read-aloud not supported in this browser",
			"sync.error": "Failed to sync mode state (server unavailable)"
		};
		//#endregion
		//#region settings store
		/**
		* Shared plugin state, persisted in localStorage so the mode and prefs
		* survive reloads. `enabled` is per-session (each conversation keeps its
		* own voice-mode flag); prefs (target language, rate, auto-read, echo,
		* auto-send) are global browser prefs.
		*/
		const STORAGE_KEY = "voice-by-edge.state";
		/** Legacy pre-rename key: settings saved under the old plugin name. */
		const LEGACY_STORAGE_KEY = "voice-practice.state";
		const DEFAULT_PREFS = {
			targetLang: "en",
			rate: 1,
			autoRead: true,
			echo: false,
			autoSend: true,
			continuous: false
		};
		let state = null;
		function loadState() {
			try {
				const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
				if (raw && typeof raw === "object") {
					return {
						enabled: raw.enabled && typeof raw.enabled === "object" ? raw.enabled : {},
						prefs: {
							...DEFAULT_PREFS,
							...raw.prefs ?? {}
						}
					};
				}
				// One-time migration from the pre-rename storage key.
				const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || "null");
				if (legacy && typeof legacy === "object") {
					localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));
					try { localStorage.removeItem(LEGACY_STORAGE_KEY); } catch { /* ignore */ }
					return {
						enabled: legacy.enabled && typeof legacy.enabled === "object" ? legacy.enabled : {},
						prefs: {
							...DEFAULT_PREFS,
							...legacy.prefs ?? {}
						}
					};
				}
			} catch {}
			return {
				enabled: {},
				prefs: { ...DEFAULT_PREFS }
			};
		}
		state = loadState();
		const stateListeners = new Set();
		function persistState() {
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
			} catch {}
		}
		function updateState(mutator) {
			mutator(state);
			persistState();
			stateListeners.forEach((fn) => fn());
		}
		function subscribeState(fn) {
			stateListeners.add(fn);
			return () => stateListeners.delete(fn);
		}
		/** Selector hook over the shared plugin state. */
		function useVoiceState(selector) {
			return react.useSyncExternalStore(subscribeState, () => selector(state));
		}
		//#endregion
		//#region text utilities
		/**
		* Strip markdown-ish syntax so the synthesizer reads plain prose.
		* @param {string} content - raw message markdown.
		* @returns {string} speakable plain text.
		*/
		function ttsText(content) {
			return String(content ?? "")
				.replace(/```[\s\S]*?```/g, " ")
				.replace(/`([^`]*)`/g, "$1")
				.replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
				.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
				.replace(/^#{1,6}\s+/gm, "")
				.replace(/[*_~>#|]/g, " ")
				.replace(/\s*\n\s*\n\s*/g, "\n")
				.replace(/[ \t]{2,}/g, " ")
				.trim();
		}
		/**
		* Heuristic language detection for one text chunk: counts CJK ideographs
		* against latin letters.
		* @param {string} text - chunk to classify.
		* @returns {'zh-CN' | 'en-US'} the detected voice locale.
		*/
		function detectLang(text) {
			let cjk = 0;
			let latin = 0;
			for (const ch of text) {
				const code = ch.codePointAt(0);
				if (code >= 0x4E00 && code <= 0x9FFF) cjk++;
				else if (/[a-zA-Z]/.test(ch)) latin++;
			}
			return cjk >= latin && cjk > 0 ? "zh-CN" : "en-US";
		}
		/** Split into sentences, keeping the trailing punctuation. */
		function splitSentences(text) {
			const parts = text.split(/(?<=[.!?。！？])\s+/);
			const out = [];
			for (const p of parts) {
				const s = p.trim();
				if (s !== "") out.push(s);
			}
			return out;
		}
		/**
		* Group sentences into speakable chunks: consecutive sentences in the
		* same language merge up to MAX_CHUNK chars; a language switch starts a
		* new chunk (so bilingual replies read in the right voice per part).
		* @param {string} text - cleaned text.
		* @returns {Array<{text: string, lang: string}>} chunk list.
		*/
		function buildSegments(text) {
			const MAX_CHUNK = 220;
			const sentences = splitSentences(text);
			const segments = [];
			for (const sentence of sentences) {
				const lang = detectLang(sentence);
				// A single sentence longer than the chunk budget (dense tables /
				// lists without sentence-final punctuation) must still be split so
				// the host TTS text limit (600 chars) is never exceeded.
				if (sentence.length > MAX_CHUNK) {
					for (let i = 0; i < sentence.length; i += MAX_CHUNK) {
						segments.push({ text: sentence.slice(i, i + MAX_CHUNK), lang });
					}
					continue;
				}
				const last = segments[segments.length - 1];
				if (last !== undefined && last.lang === lang && last.text.length + sentence.length + 1 <= MAX_CHUNK) {
					last.text += " " + sentence;
				} else {
					segments.push({ text: sentence, lang });
				}
			}
			return segments;
		}
		/** Extract plain text from an assistant node's blocks. */
		function assistantText(node) {
			return (node?.blocks ?? [])
				.filter((b) => b.kind === "text")
				.map((b) => b.text)
				.join("\n");
		}
		/** Extract plain text from a user/steering node's content blocks. */
		function messageText(node) {
			return (node?.content ?? [])
				.filter((b) => b.type === "text" && typeof b.text === "string")
				.map((b) => b.text)
				.join("\n");
		}
		/** Newest finalized assistant node in a snapshot, or null. */
		function latestAssistantNode(nodes) {
			for (let i = nodes.length - 1; i >= 0; i--) {
				const n = nodes[i];
				if (n.kind === "assistant" && assistantText(n) !== "") return n;
			}
			return null;
		}
		/** Newest user node in a snapshot, or null. */
		function latestUserNode(nodes) {
			for (let i = nodes.length - 1; i >= 0; i--) {
				const n = nodes[i];
				if (n.kind === "user" && messageText(n) !== "") return n;
			}
			return null;
		}
		//#endregion
		//#region TTS engine (host edge-tts first, Web Speech API fallback)
		/**
		* Bilingual read-aloud engine. Primary path: the host synthesizes MP3
		* through the Microsoft Edge Read-Aloud service (/voice-by-edge/api/tts,
		* msedge-tts) and the browser plays it — high-quality neural voices for
		* both en-US and zh-CN, no dependence on local OS voices. Fallback path:
		* the Web Speech API (speechSynthesis) with per-chunk voice picking.
		*/
		const SPEECH_OK = typeof window !== "undefined" && "speechSynthesis" in window;
		/** Voice short names served by the host TTS endpoint, per chunk locale. */
		const EDGE_VOICE_BY_LANG = {
			"en-US": "en-US-AriaNeural",
			"zh-CN": "zh-CN-XiaoxiaoNeural"
		};
		let speakQueue = [];
		let speakActive = false;
		let edgeAbort = null;
		let currentAudio = null;
		const speakListeners = new Set();
		function setSpeakActive(value) {
			speakActive = value;
			speakListeners.forEach((fn) => fn());
		}
		/** Hook: true while the engine is playing a queue. */
		function useSpeakActive() {
			return react.useSyncExternalStore((fn) => {
				speakListeners.add(fn);
				return () => speakListeners.delete(fn);
			}, () => speakActive);
		}
		/**
		* Fetch one synthesized MP3 chunk from the host and play it to
		* completion. Resolves false when the endpoint fails or playback is
		* blocked (autoplay policy, aborted fetch).
		* @param {{text: string, lang: string}} seg - one bilingual chunk.
		* @param {number} rate - speech rate.
		* @returns {Promise<boolean>} true when the chunk played to the end.
		*/
		function playEdgeSegment(seg, rate) {
			const voice = EDGE_VOICE_BY_LANG[seg.lang] || "en-US-AriaNeural";
			const url = "/voice-by-edge/api/tts?text=" + encodeURIComponent(seg.text)
				+ "&voice=" + encodeURIComponent(voice)
				+ "&rate=" + encodeURIComponent(String(rate));
			return fetch(url, { signal: edgeAbort ? edgeAbort.signal : undefined, cache: "no-store" })
				.then(async (res) => {
					if (!res.ok) return false;
					const blob = await res.blob();
					if (blob.size === 0 || !speakActive) return false;
					const audio = new Audio();
					currentAudio = audio;
					const objectUrl = URL.createObjectURL(blob);
					audio.src = objectUrl;
					let played = false;
					try {
						await audio.play();
						played = true;
					} catch { /* autoplay blocked */ }
					if (played) {
						await new Promise((resolve) => {
							audio.onended = () => resolve();
							audio.onerror = () => resolve();
						});
					}
					URL.revokeObjectURL(objectUrl);
					if (currentAudio === audio) currentAudio = null;
					return played && speakActive;
				})
				.catch(() => false);
		}
		/**
		* Play every chunk through the host edge-tts service in order.
		* @returns {Promise<boolean>} true when all chunks played.
		*/
		async function speakViaEdge(segments, rate) {
			edgeAbort = new AbortController();
			for (const seg of segments) {
				if (!speakActive) return false;
				const ok = await playEdgeSegment(seg, rate);
				if (!ok) return false;
			}
			return true;
		}
		// Local fallback: Web Speech API voices.
		let voiceCache = [];
		let voicesReady = false;
		function ensureVoices() {
			if (voicesReady || !SPEECH_OK) return;
			voiceCache = window.speechSynthesis.getVoices();
			if (voiceCache.length > 0) {
				voicesReady = true;
				return;
			}
			window.speechSynthesis.onvoiceschanged = () => {
				voiceCache = window.speechSynthesis.getVoices();
				voicesReady = voiceCache.length > 0;
			};
		}
		/** Pick the best local voice for a locale: exact match, then language-prefix match. */
		function pickVoice(lang) {
			ensureVoices();
			const l = lang.toLowerCase();
			const prefix = l.split("-")[0];
			return voiceCache.find((v) => (v.lang || "").toLowerCase() === l)
				|| voiceCache.find((v) => (v.lang || "").toLowerCase().startsWith(prefix))
				|| null;
		}
		function pumpLocalQueue(rate) {
			if (!speakActive || speakQueue.length === 0) {
				speakQueue = [];
				setSpeakActive(false);
				return;
			}
			const item = speakQueue.shift();
			const utterance = new SpeechSynthesisUtterance(item.text);
			utterance.lang = item.lang;
			const voice = pickVoice(item.lang);
			if (voice !== null) utterance.voice = voice;
			utterance.rate = rate;
			utterance.pitch = 1;
			utterance.onend = () => pumpLocalQueue(rate);
			utterance.onerror = () => pumpLocalQueue(rate);
			window.speechSynthesis.speak(utterance);
		}
		function speakViaLocal(segments, rate) {
			if (!SPEECH_OK) return false;
			window.speechSynthesis.cancel();
			speakQueue = segments;
			setSpeakActive(true);
			pumpLocalQueue(Number(rate) || 1);
			return true;
		}
		/**
		* Speak one text with automatic per-segment bilingual voices.
		* @param {string} text - raw markdown text.
		* @param {number} rate - speech rate.
		* @returns {Promise<boolean>} whether speaking started.
		*/
		async function speakText(text, rate) {
			stopSpeaking();
			const clean = ttsText(text);
			if (clean === "") return false;
			const segments = buildSegments(clean);
			if (segments.length === 0) return false;
			setSpeakActive(true);
			const ok = await speakViaEdge(segments, rate);
			if (ok) {
				setSpeakActive(false);
				return true;
			}
			// Edge service unavailable → fall back to local synthesis.
			if (speakActive) {
				speakViaLocal(segments, rate);
				return true;
			}
			return false;
		}
		/** Stop any in-flight speech and clear the queue. */
		function stopSpeaking() {
			if (edgeAbort !== null) {
				try { edgeAbort.abort(); } catch { /* ignore */ }
				edgeAbort = null;
			}
			if (currentAudio !== null) {
				try { currentAudio.pause(); } catch { /* ignore */ }
				currentAudio = null;
			}
			if (SPEECH_OK) window.speechSynthesis.cancel();
			speakQueue = [];
			setSpeakActive(false);
		}
		//#endregion
		//#region STT (Web Speech API recognition)
		/** True while the mic is capturing (used to suppress auto-read). */
		let micBusy = false;
		/** Whether this browser exposes the SpeechRecognition API at all. */
		const STT_SUPPORTED = typeof window !== "undefined"
			&& Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
		/**
		* Map a recognizer error code to a locale key with actionable guidance.
		* @param {string} code - SpeechRecognitionErrorEvent.error.
		* @returns {string} locale key under the voice-by-edge namespace.
		*/
		function sttErrorKey(code) {
			if (code === "not-allowed" || code === "service-not-allowed") return "bar.err.notAllowed";
			// Chromium reports `audio-capture` when no usable input device exists.
			if (code === "audio-capture" || code === "noDevice") return "bar.err.noDevice";
			if (code === "network") return "bar.err.service";
			if (code === "no-speech") return "bar.err.noSpeech";
			if (code === "unsupported") return "bar.err.unsupported";
			return "bar.mic.error";
		}
		/**
		* Probe whether the browser sees at least one audio input device,
		* without requesting the mic permission (labels stay empty, but kinds
		* are still reported). Resolves false only when truly no input exists.
		* @returns {Promise<boolean>}
		*/
		function hasMicDevice() {
			if (typeof navigator === "undefined" || !navigator.mediaDevices
				|| typeof navigator.mediaDevices.enumerateDevices !== "function") {
				return Promise.resolve(true); // cannot probe → assume available
			}
			return navigator.mediaDevices.enumerateDevices()
				.then((devices) => devices.some((d) => d.kind === "audioinput"))
				.catch(() => true);
		}
		/**
		* Create a speech recognizer for one locale.
		* @param {string} lang - 'en-US' | 'zh-CN' | ….
		* @param {{onText: (text: string, isFinal: boolean) => void, onEnd: () => void, onError: (code: string) => void}} handlers
		* @returns {object|null} the recognizer, or null when unsupported.
		*/
		function createRecognizer(lang, handlers) {
			const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
			if (!SR) return null;
			const rec = new SR();
			rec.lang = lang;
			rec.interimResults = true;
			rec.continuous = false;
			rec.maxAlternatives = 1;
			rec.onresult = (event) => {
				let text = "";
				for (let i = event.resultIndex; i < event.results.length; i++) {
					text += event.results[i][0].transcript;
				}
				const last = event.results[event.results.length - 1];
				handlers.onText(text, last !== undefined && last.isFinal);
			};
			rec.onend = () => handlers.onEnd();
			rec.onerror = (event) => handlers.onError(String(event.error ?? "unknown"));
			return rec;
		}
		/** Resolve the recognition locale for the current target language pref. */
		function sttLangOf(targetLang) {
			if (targetLang === "zh") return "zh-CN";
			if (targetLang === "en") return "en-US";
			return "en-US";
		}
		//#endregion
		//#region server sync
		/** Push the per-session mode state to the host (fire-and-forget). */
		function postMode(sessionId, payload) {
			try {
				fetch("/voice-by-edge/api/mode", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({ sessionId, ...payload }),
					cache: "no-store"
				}).catch(() => {});
			} catch {}
		}
		//#endregion
		//#region components
		/**
		* The 语音交流 mode toggle in the composer tool row
		* (`conversation.input.left`). Turns the mode on/off for the current
		* session and syncs the state to the host (which injects the
		* voice-by-edge guidance into the model prompt for that session).
		*/
		function VoiceToggle(props) {
			const sessionId = props.sessionId;
			const enabled = useVoiceState((s) => Boolean(s.enabled[sessionId]));
			const toggle = () => {
				const next = !enabled;
				updateState((s) => {
					if (next) s.enabled[sessionId] = true;
					else delete s.enabled[sessionId];
				});
				if (next) {
					// Baseline the auto-read so pre-existing history is not re-read.
					const latest = latestAssistantNode(props.session?.nodes ?? []);
					autoReadBaseline.set(sessionId, latest === null ? -1 : latest.seq);
				} else {
					stopSpeaking();
				}
				postMode(sessionId, {
					enabled: next,
					targetLang: state.prefs.targetLang,
					autoRead: state.prefs.autoRead,
					echo: state.prefs.echo
				});
			};
			return h("button", {
				type: "button",
				className: "vp-toggle" + (enabled ? " vp-toggle-on" : ""),
				title: enabled ? props.t("toggle.on.title") : props.t("toggle.off.title"),
				"aria-pressed": enabled,
				"aria-label": enabled ? props.t("toggle.on.title") : props.t("toggle.off.title"),
				onClick: toggle
			}, enabled ? "🎙" : "🎤");
		}
		/** Per-session baseline: highest assistant seq already read by auto-read. */
		const autoReadBaseline = new Map();
		/** Per-session baseline for echo playback of the user's own messages. */
		const echoBaseline = new Map();
		/**
		* The voice-by-edge control bar under the composer
		* (`conversation.composer.dock`): practice-language select, mic button,
		* auto-read / echo / auto-send chips, rate select, stop button, and a
		* live status dot. Renders nothing while the mode is off.
		*/
		function VoiceControlBar(props) {
			const sessionId = props.sessionId;
			const snapshot = props.session;
			const enabled = useVoiceState((s) => Boolean(s.enabled[sessionId]));
			const targetLang = useVoiceState((s) => s.prefs.targetLang);
			const rate = useVoiceState((s) => s.prefs.rate);
			const autoRead = useVoiceState((s) => s.prefs.autoRead);
			const echo = useVoiceState((s) => s.prefs.echo);
			const autoSend = useVoiceState((s) => s.prefs.autoSend);
			const continuous = useVoiceState((s) => s.prefs.continuous);
			const speaking = useSpeakActive();
			const [listening, setListening] = react.useState(false);
			const [sttError, setSttError] = react.useState(null);
			const recRef = react.useRef(null);
			const finalTextRef = react.useRef("");
			/** True once the user (or mode teardown) asked to stop; blocks chain restarts. */
			const stopRequestedRef = react.useRef(false);
			const restartTimerRef = react.useRef(null);
			const clearRestartTimer = () => {
				if (restartTimerRef.current !== null) {
					clearTimeout(restartTimerRef.current);
					restartTimerRef.current = null;
				}
			};
			/** Per-session watchdog: no result events → the recognizer may be silently stuck. */
			const watchdogTimerRef = react.useRef(null);
			const transientCountRef = react.useRef(0);
			const clearWatchdog = () => {
				if (watchdogTimerRef.current !== null) {
					clearTimeout(watchdogTimerRef.current);
					watchdogTimerRef.current = null;
				}
			};
			const resetWatchdog = () => {
				clearWatchdog();
				if (stopRequestedRef.current || !state.prefs.continuous) return;
				watchdogTimerRef.current = setTimeout(() => {
					watchdogTimerRef.current = null;
					// 10s without any result event → abort so onend reopens a fresh capture.
					if (!stopRequestedRef.current && state.prefs.continuous && recRef.current !== null) {
						try { recRef.current.abort(); } catch {}
					}
				}, 10000);
			};

			// Auto read-aloud: speak finalized assistant messages that arrived
			// after the baseline while the mode + auto-read are on.
			react.useEffect(() => {
				if (!enabled || !autoRead || !SPEECH_OK || micBusy) return;
				if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
				const latest = latestAssistantNode(snapshot?.nodes ?? []);
				if (latest === null) return;
				const baseline = autoReadBaseline.get(sessionId) ?? -1;
				if (latest.seq > baseline) {
					autoReadBaseline.set(sessionId, latest.seq);
					speakText(assistantText(latest), rate);
				}
			}, [snapshot, enabled, autoRead, rate, sessionId]);

			// Echo: speak the user's own message back (pronunciation feedback).
			react.useEffect(() => {
				if (!enabled || !echo || !SPEECH_OK || micBusy) return;
				const latest = latestUserNode(snapshot?.nodes ?? []);
				if (latest === null) return;
				const baseline = echoBaseline.get(sessionId) ?? -1;
				if (latest.seq > baseline) {
					echoBaseline.set(sessionId, latest.seq);
					speakText(messageText(latest), rate);
				}
			}, [snapshot, enabled, echo, rate, sessionId]);

			// Stop recognition + speech when the mode is turned off / unmounted.
			react.useEffect(() => {
				if (!enabled) {
					stopRequestedRef.current = true;
					clearRestartTimer();
					clearWatchdog();
					if (recRef.current !== null) {
						try { recRef.current.abort(); } catch {}
						recRef.current = null;
					}
					micBusy = false;
					setListening(false);
					stopSpeaking();
				} else {
					stopRequestedRef.current = false;
				}
				return () => {
					stopRequestedRef.current = true;
					clearRestartTimer();
					clearWatchdog();
					if (recRef.current !== null) {
						try { recRef.current.abort(); } catch {}
						recRef.current = null;
					}
					micBusy = false;
				};
			}, [enabled]);

			if (!enabled) return null;

			const setPref = (key, value) => {
				updateState((s) => {
					s.prefs[key] = value;
				});
				postMode(sessionId, {
					enabled: true,
					targetLang: key === "targetLang" ? value : state.prefs.targetLang,
					autoRead: state.prefs.autoRead,
					echo: state.prefs.echo
				});
			};

			const startMic = async () => {
				if (!STT_SUPPORTED) {
					setSttError("unsupported");
					return;
				}
				// No input device → the recognizer would fail with `audio-capture`;
				// surface an actionable message instead of a generic error.
				if (!(await hasMicDevice())) {
					setSttError("noDevice");
					return;
				}
				if (listening) {
					stopMic();
					return;
				}
				stopRequestedRef.current = false;
				stopSpeaking();
				finalTextRef.current = "";
				setSttError(null);
				setListening(true);
				startSession();
			};
			/** Start one SpeechRecognition session; in hands-free (continuous) mode the chain reopens automatically. */
			const scheduleRestart = (delay) => {
				clearRestartTimer();
				restartTimerRef.current = setTimeout(() => {
					restartTimerRef.current = null;
					if (!stopRequestedRef.current) {
						setListening(true);
						startSession();
					}
				}, delay);
			};
			const startSession = () => {
				if (stopRequestedRef.current) return;
				const rec = createRecognizer(sttLangOf(state.prefs.targetLang), {
					onText: (text) => {
						finalTextRef.current = text;
						if (props.inputActions !== undefined) props.inputActions.setDraft(text);
						transientCountRef.current = 0;
						resetWatchdog();
					},
					onEnd: () => {
						clearWatchdog();
						const text = finalTextRef.current;
						finalTextRef.current = "";
						micBusy = false;
						setSttError(null);
						if (text.trim() !== "" && state.prefs.autoSend && props.inputActions !== undefined) {
							props.inputActions.submit();
						}
						if (state.prefs.continuous && !stopRequestedRef.current) {
							// Hands-free: resume after a beat so Chromium fully tears the
							// previous capture down, then keep listening for the next sentence.
							scheduleRestart(1000);
						} else {
							setListening(false);
						}
					},
					onError: (code) => {
						clearWatchdog();
						micBusy = false;
						setListening(false);
						setSttError(code);
						// Transient failures (no-speech / aborted) may retry silently in
						// hands-free mode; permanent ones (permission, service, device) stop.
						const permanent = code === "not-allowed" || code === "service-not-allowed"
							|| code === "network" || code === "audio-capture" || code === "unsupported";
						if (state.prefs.continuous && !stopRequestedRef.current && !permanent) {
							transientCountRef.current += 1;
							// Cap transient retries to avoid a hot loop in a broken service.
							if (transientCountRef.current > 3) {
								stopMic();
								return;
							}
							scheduleRestart(700);
						}
					}
				});
				if (rec === null) {
					setSttError("unsupported");
					setListening(false);
					return;
				}
				recRef.current = rec;
				micBusy = true;
				try {
					rec.start();
					if (state.prefs.continuous) resetWatchdog();
				} catch {
					micBusy = false;
					setListening(false);
					setSttError("error");
					if (state.prefs.continuous && !stopRequestedRef.current) {
						transientCountRef.current += 1;
						if (transientCountRef.current <= 3) scheduleRestart(800);
					}
				}
			};
			/** Stop listening in either mode; no further sessions in the chain. */
			const stopMic = () => {
				stopRequestedRef.current = true;
				clearRestartTimer();
				clearWatchdog();
				if (recRef.current !== null) {
					try { recRef.current.stop(); } catch {}
					recRef.current = null;
				}
				micBusy = false;
				setListening(false);
			};

			const statusDot = sttError !== null
				? "vp-dot vp-dot-listening"
				: listening
					? "vp-dot vp-dot-listening"
					: speaking
						? "vp-dot vp-dot-busy"
						: "vp-dot";
			const statusText = sttError !== null
				? props.t(sttErrorKey(sttError))
				: listening
					? props.t("bar.status.listening")
					: speaking
						? props.t("bar.status.speaking")
						: props.t("bar.status.idle");

			return h("div", { className: "vp-bar", "data-voice-by-edge": true }, [
				h("span", { key: "label", style: { fontWeight: 600, whiteSpace: "nowrap" } }, props.t("bar.label")),
				h("label", { key: "lang", style: { display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" } }, [
					h("span", { key: "l", style: { opacity: .8 } }, props.t("bar.lang.label")),
					h("select", {
						key: "s",
						className: "vp-select",
						value: targetLang,
						"aria-label": props.t("bar.lang.label"),
						onChange: (e) => setPref("targetLang", e.target.value)
					}, [
						h("option", { key: "en", value: "en" }, props.t("bar.lang.en")),
						h("option", { key: "zh", value: "zh" }, props.t("bar.lang.zh")),
						h("option", { key: "auto", value: "auto" }, props.t("bar.lang.auto"))
					])
				]),
				h("button", {
					key: "mic",
					type: "button",
					className: "vp-chip"
						+ (listening ? " vp-chip-on vp-chip-danger" : "")
						+ (!STT_SUPPORTED ? " vp-chip-danger" : ""),
					title: !STT_SUPPORTED
						? props.t("bar.err.unsupported")
						: listening ? props.t("bar.mic.stop") : props.t("bar.mic.start"),
					"aria-pressed": listening,
					onClick: startMic
				}, listening
					? "⏹ 聆听中…"
					: !STT_SUPPORTED
						? "🚫 " + props.t("bar.err.unsupported")
						: "🎤 " + props.t("bar.mic.start")),
				h("button", {
					key: "continuous",
					type: "button",
					className: "vp-chip" + (continuous ? " vp-chip-on" : ""),
					title: props.t("bar.continuous"),
					"aria-pressed": continuous,
					onClick: () => {
						const next = !continuous;
						setPref("continuous", next);
						// The toggle doubles as the hands-free master switch:
						// turning it on starts listening immediately, off stops it.
						if (next && !listening) startMic();
						else if (!next && listening) stopMic();
					}
				}, (continuous ? "🎙 " : "🎧 ") + props.t("bar.continuous")),
				h("button", {
					key: "autoread",
					type: "button",
					className: "vp-chip" + (autoRead ? " vp-chip-on" : ""),
					title: props.t("bar.autoRead"),
					"aria-pressed": autoRead,
					onClick: () => setPref("autoRead", !autoRead)
				}, (autoRead ? "🔊 " : "🔇 ") + props.t("bar.autoRead")),
				h("button", {
					key: "echo",
					type: "button",
					className: "vp-chip" + (echo ? " vp-chip-on" : ""),
					title: props.t("bar.echo"),
					"aria-pressed": echo,
					onClick: () => setPref("echo", !echo)
				}, "🔁 " + props.t("bar.echo")),
				h("button", {
					key: "autosend",
					type: "button",
					className: "vp-chip" + (autoSend ? " vp-chip-on" : ""),
					title: props.t("bar.autoSend"),
					"aria-pressed": autoSend,
					onClick: () => setPref("autoSend", !autoSend)
				}, "⏎ " + props.t("bar.autoSend")),
				h("label", { key: "rate", style: { display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" } }, [
					h("span", { key: "l", style: { opacity: .8 } }, props.t("bar.rate")),
					h("select", {
						key: "s",
						className: "vp-select",
						value: String(rate),
						"aria-label": props.t("bar.rate"),
						onChange: (e) => setPref("rate", Number(e.target.value))
					}, ["0.75", "1", "1.25", "1.5"].map((v) => h("option", { key: v, value: v }, v + "×")))
				]),
				speaking
					? h("button", {
						key: "stop",
						type: "button",
						className: "vp-chip",
						title: props.t("bar.stop"),
						onClick: stopSpeaking
					}, "⏹ " + props.t("bar.stop"))
					: null,
				h("span", { key: "status", className: "vp-status" }, [
					h("span", { key: "dot", className: statusDot, "aria-hidden": true }),
					h("span", { key: "text" }, statusText)
				])
			]);
		}
		/**
		* Per-assistant-message 朗读 button (`conversation.chat.assistant-actions`):
		* reads that message aloud with bilingual voices.
		*/
		function ReadAloudAction(props) {
			const messageId = props.messageId;
			const nodes = props.useSession((s) => s.nodes);
			const rate = useVoiceState((s) => s.prefs.rate);
			const speaking = useSpeakActive();
			const node = react.useMemo(
				() => nodes.find((n) => n.kind === "assistant" && n.messageId === messageId),
				[nodes, messageId]
			);
			if (node === undefined) return null;
			const text = assistantText(node);
			if (text === "") return null;
			const active = speaking;
			const onClick = () => {
				if (!SPEECH_OK) return;
				if (active) stopSpeaking();
				else speakText(text, rate);
			};
			return h("button", {
				type: "button",
				className: "vp-read" + (active ? " vp-read-active" : ""),
				title: active ? props.t("read.title.active") : props.t("read.title"),
				"aria-label": active ? props.t("read.title.active") : props.t("read.title"),
				onClick
			}, active ? "⏹" : "🔊");
		}
		//#endregion
		//#region registration
		const name = "voice-by-edge";
		/** Required services: the slot registry and the locale service. */
		const inject = ["slots", "locale"];
		/**
		* Client plugin body: register the composer toggle, the control bar, and
		* the per-message read buttons.
		* @param ctx - client root context with slots and locale available.
		*/
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, { zh, en }), "voice-by-edge: dictionaries");
			ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
				name: "conversation.input.left",
				id: "voice-by-edge-toggle",
				order: 20,
				locale: NS
			}, VoiceToggle));
			ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
				name: "conversation.composer.dock",
				id: "voice-by-edge-controls",
				order: 30,
				locale: NS
			}, VoiceControlBar));
			ctx.slots.inject("conversation.chat.assistant-actions", () => ctx.slots.register({
				name: "conversation.chat.assistant-actions",
				id: "voice-by-edge-read",
				order: 40,
				locale: NS
			}, ReadAloudAction));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map
