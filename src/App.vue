<template>
    <div class="container">
        <header>
            <h1>🔥 魔性摇一摇生成器</h1>
            <p class="subtitle">打开直接摇！双手抱头，跟着节拍动起来！</p>
        </header>

        <main>
            <!-- 预览舞台（默认直接显示，打开就能玩） -->
            <div class="preview-section">
                <div class="stage" :class="{ flash: showFlash, 'shaking-stage': isShaking }">
                    <!-- 动态背景光效 -->
                    <div class="stage-bg"></div>
                    <div class="light-spot light-1"></div>
                    <div class="light-spot light-2"></div>

                    <!-- 人物容器 -->
                    <div
                        ref="characterRef"
                        class="character-container"
                        :class="{ shaking: isShaking }"
                    >
                        <img v-if="currentImage" :src="currentImage" alt="人物">
                        <!-- 默认内置人物占位 -->
                        <svg v-else viewBox="0 0 200 350" xmlns="http://www.w3.org/2000/svg">
                            <!-- 身体 -->
                            <ellipse cx="100" cy="300" rx="60" ry="40" fill="#2c3e50"/>
                            <rect x="55" y="150" width="90" height="160" rx="20" fill="#34495e"/>
                            <!-- 头 -->
                            <circle cx="100" cy="100" r="55" fill="#fdbcb4"/>
                            <!-- 头发 -->
                            <path d="M 45 90 Q 50 40 100 35 Q 150 40 155 90 Q 150 60 100 55 Q 50 60 45 90" fill="#2c3e50"/>
                            <!-- 眼睛 -->
                            <circle cx="80" cy="100" r="5" fill="#000"/>
                            <circle cx="120" cy="100" r="5" fill="#000"/>
                            <!-- 嘴 -->
                            <path d="M 85 125 Q 100 140 115 125" stroke="#000" stroke-width="3" fill="none" stroke-linecap="round"/>
                            <!-- 双手抱头 -->
                            <path d="M 55 130 Q 30 80 60 50 Q 80 70 75 100" fill="#fdbcb4" stroke="#333" stroke-width="2"/>
                            <path d="M 145 130 Q 170 80 140 50 Q 120 70 125 100" fill="#fdbcb4" stroke="#333" stroke-width="2"/>
                            <!-- 西装 -->
                            <path d="M 55 150 L 100 180 L 145 150 L 145 310 L 55 310 Z" fill="#e74c3c"/>
                            <path d="M 85 150 L 100 180 L 115 150" fill="#c0392b"/>
                            <rect x="98" y="180" width="4" height="80" fill="#f1c40f"/>
                        </svg>
                    </div>
                </div>

                <!-- 控制按钮 -->
                <div class="controls">
                    <button
                        class="btn btn-primary"
                        :class="{ shaking: isShaking }"
                        @click="toggleShake"
                    >
                        {{ isShaking ? '🛑 停！别摇了！' : '🕺 开始摇！' }}
                    </button>
                    <label class="btn btn-secondary">
                        📷 上传图片
                        <input type="file" accept="image/*" hidden @change="onFileSelected">
                    </label>
                    <button v-if="currentImage" class="btn btn-secondary" @click="resetImage">
                        👤 换回默认
                    </button>
                </div>

                <!-- 灵敏度调节 -->
                <div class="settings">
                    <label>摇摆强度：</label>
                    <input
                        type="range"
                        v-model.number="intensity"
                        min="1"
                        max="3"
                        step="0.5"
                    >
                    <span>{{ intensityLabels[intensity] }}</span>
                </div>

                <p class="tip">💡 提示：上传透明背景PNG图片效果最佳，按空格键也能开始/停止</p>
            </div>
        </main>

        <footer>
            <p>🔥 就是这个味儿！越摇越上头</p>
        </footer>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

// 状态
const isShaking = ref(false)
const currentImage = ref('')
const intensity = ref(1.5)
const showFlash = ref(false)

// 强度标签
const intensityLabels = {
    1: '轻微',
    1.5: '中等',
    2: '魔性',
    2.5: '癫狂',
    3: '精神污染'
}

// 音频相关
let audioContext = null
let beatInterval = null
let animationFrameId = null
let flashTimeout = null

// 切换摇动状态
function toggleShake() {
    if (isShaking.value) {
        stopShaking()
    } else {
        startShaking()
    }
}

function startShaking() {
    isShaking.value = true
    updateDynamicStyle()
    startBeat()

    // 手机震动
    if (navigator.vibrate) {
        beatInterval = setInterval(() => {
            navigator.vibrate(80)
        }, 450 / intensity.value)
    }

    // 闪光效果
    scheduleFlash()
}

function stopShaking() {
    isShaking.value = false
    stopBeat()

    if (beatInterval) {
        clearInterval(beatInterval)
        beatInterval = null
    }

    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
        animationFrameId = null
    }

    if (flashTimeout) {
        clearTimeout(flashTimeout)
        flashTimeout = null
    }

    showFlash.value = false
}

// 闪光效果
function scheduleFlash() {
    if (!isShaking.value) return

    showFlash.value = true
    flashTimeout = setTimeout(() => {
        showFlash.value = false
    }, 200)

    setTimeout(scheduleFlash, 200 + Math.random() * 800)
}

// 更新动态动画样式
function updateDynamicStyle() {
    let styleEl = document.getElementById('dynamicShakeStyle')
    if (!styleEl) {
        styleEl = document.createElement('style')
        styleEl.id = 'dynamicShakeStyle'
        document.head.appendChild(styleEl)
    }

    const rotate = 8 * intensity.value
    const translateY = 15 * intensity.value
    const scale = 0.03 * intensity.value
    const duration = 0.45 / intensity.value
    const stageDuration = 0.15 / intensity.value

    styleEl.textContent = `
        .character-container.shaking {
            animation-duration: ${duration}s !important;
        }
        .stage.shaking-stage {
            animation-duration: ${stageDuration}s !important;
        }
        @keyframes yaoYiYao {
            0% {
                transform: translateX(-50%) rotate(-${rotate}deg) translateY(0) scale(1);
            }
            25% {
                transform: translateX(-48%) rotate(${rotate * 0.6}deg) translateY(-${translateY * 0.7}px) scale(${1 + scale * 0.7});
            }
            50% {
                transform: translateX(-52%) rotate(-${rotate * 0.6}deg) translateY(-${translateY * 0.3}px) scale(${1 - scale * 0.7});
            }
            75% {
                transform: translateX(-47%) rotate(${rotate}deg) translateY(-${translateY}px) scale(${1 + scale});
            }
            100% {
                transform: translateX(-50%) rotate(-${rotate}deg) translateY(0) scale(1);
            }
        }
    `

    // 重新开始节拍匹配新速度
    if (isShaking.value) {
        stopBeat()
        startBeat()
        if (beatInterval) {
            clearInterval(beatInterval)
        }
        if (navigator.vibrate) {
            beatInterval = setInterval(() => {
                navigator.vibrate(80)
            }, 450 / intensity.value)
        }
    }
}

// Web Audio 鼓点
function startBeat() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)()
    }

    const bpm = 130 * intensity.value
    const beatDuration = 60 / bpm
    let nextBeat = audioContext.currentTime
    let beatCount = 0

    function playKick(time) {
        const osc = audioContext.createOscillator()
        const gain = audioContext.createGain()

        osc.connect(gain)
        gain.connect(audioContext.destination)

        osc.frequency.setValueAtTime(150, time)
        osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5)

        gain.gain.setValueAtTime(1, time)
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.5)

        osc.start(time)
        osc.stop(time + 0.5)
    }

    function playSnare(time) {
        const noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.2, audioContext.sampleRate)
        const output = noiseBuffer.getChannelData(0)
        for (let i = 0; i < noiseBuffer.length; i++) {
            output[i] = Math.random() * 2 - 1
        }

        const noise = audioContext.createBufferSource()
        noise.buffer = noiseBuffer
        const noiseGain = audioContext.createGain()
        const noiseFilter = audioContext.createBiquadFilter()

        noiseFilter.type = 'highpass'
        noiseFilter.frequency.value = 1000
        noiseGain.gain.setValueAtTime(0.8, time)
        noiseGain.gain.exponentialRampToValueAtTime(0.01, time + 0.2)

        noise.connect(noiseFilter)
        noiseFilter.connect(noiseGain)
        noiseGain.connect(audioContext.destination)

        noise.start(time)
    }

    function scheduleBeat() {
        while (nextBeat < audioContext.currentTime + 0.1) {
            playKick(nextBeat)
            if (beatCount % 2 === 1) {
                playSnare(nextBeat)
            }
            nextBeat += beatDuration / 2
            beatCount++
        }

        if (isShaking.value) {
            animationFrameId = requestAnimationFrame(scheduleBeat)
        }
    }

    scheduleBeat()
}

function stopBeat() {
    if (audioContext) {
        audioContext.close()
        audioContext = null
    }
}

// 文件上传
function onFileSelected(e) {
    const file = e.target.files[0]
    if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
            currentImage.value = e.target.result
        }
        reader.readAsDataURL(file)
    }
}

// 换回默认图片
function resetImage() {
    currentImage.value = ''
}

// 键盘快捷键：空格
function onKeydown(e) {
    if (e.code === 'Space') {
        e.preventDefault()
        toggleShake()
    }
}

// 监听强度变化
import { watch } from 'vue'
watch(intensity, () => {
    if (isShaking.value) {
        updateDynamicStyle()
    }
})

onMounted(() => {
    document.addEventListener('keydown', onKeydown)
    updateDynamicStyle()
    console.log('🔥 魔性摇一摇加载完成！点击"开始摇"按钮或按空格键开摇！')
})

onUnmounted(() => {
    document.removeEventListener('keydown', onKeydown)
    stopShaking()
    const styleEl = document.getElementById('dynamicShakeStyle')
    if (styleEl) {
        styleEl.remove()
    }
})
</script>

<style scoped>
.tip {
    margin-top: 15px;
    color: #808090;
    font-size: 0.9rem;
}
</style>
