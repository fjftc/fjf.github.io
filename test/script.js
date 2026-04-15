// 翻译功能实现
class Translator {
    constructor() {
        this.initElements();
        this.bindEvents();
        this.initHistory();
        this.initTheme();
    }

    // 初始化DOM元素
    initElements() {
        this.sourceText = document.getElementById('source-text');
        this.translationResult = document.getElementById('translation-result');
        this.sourceLang = document.getElementById('source-lang');
        this.targetLang = document.getElementById('target-lang');
        this.translateBtn = document.getElementById('translate-btn');
        this.swapLangsBtn = document.getElementById('swap-langs');
        this.charCount = document.querySelector('.char-count');
        this.translationTime = document.getElementById('translation-time');
    }

    // 绑定事件
    bindEvents() {
        // 翻译按钮点击事件
        this.translateBtn.addEventListener('click', () => this.translate());

        // 文本输入事件，实时更新字符数
        this.sourceText.addEventListener('input', () => {
            this.updateCharCount();
            // 自动翻译（可选）
            if (this.sourceText.value.length > 3) {
                clearTimeout(this.autoTranslateTimeout);
                this.autoTranslateTimeout = setTimeout(() => this.translate(), 1000);
            }
        });

        // 交换语言按钮点击事件
        this.swapLangsBtn.addEventListener('click', () => this.swapLanguages());

        // 复制结果按钮
        document.querySelector('button[title="复制结果"]').addEventListener('click', () => this.copyResult());

        // 清空按钮
        document.querySelector('button[title="清空"]').addEventListener('click', () => this.clearInput());

        // 语音朗读按钮
        document.querySelector('button[title="语音朗读"]').addEventListener('click', () => this.speakResult());

        // 收藏按钮
        document.querySelector('button[title="收藏"]').addEventListener('click', () => this.toggleFavorite());

        // 语音输入按钮
        document.querySelector('button[title="语音输入"]').addEventListener('click', () => this.speechInput());

        // 上传文档按钮
        document.querySelector('button[title="上传文档"]').addEventListener('click', () => this.uploadDocument());

        // 拍照翻译按钮
        document.querySelector('button[title="拍照翻译"]').addEventListener('click', () => this.cameraTranslate());

        // 分享按钮
        document.querySelector('button[title="分享"]').addEventListener('click', () => this.shareResult());

        // 历史记录按钮
        this.createHistoryButton();

        // 主题切换按钮
        this.createThemeToggle();
    }

    // 创建历史记录按钮
    createHistoryButton() {
        const historyBtn = document.createElement('button');
        historyBtn.className = 'action-btn';
        historyBtn.title = '历史记录';
        historyBtn.innerHTML = '<i class="fa fa-history"></i>';
        historyBtn.addEventListener('click', () => this.toggleHistory());
        
        const inputActions = document.querySelector('.input-actions');
        inputActions.insertBefore(historyBtn, inputActions.firstChild);
    }

    // 创建主题切换按钮
    createThemeToggle() {
        const themeToggle = document.createElement('button');
        themeToggle.className = 'theme-toggle';
        themeToggle.title = '切换主题';
        themeToggle.innerHTML = '<i class="fa fa-moon-o"></i>';
        themeToggle.addEventListener('click', () => this.toggleTheme());
        document.body.appendChild(themeToggle);
    }

    // 更新字符数
    updateCharCount() {
        const count = this.sourceText.value.length;
        this.charCount.textContent = `${count} 字符`;
    }

    // 交换语言
    swapLanguages() {
        const temp = this.sourceLang.value;
        this.sourceLang.value = this.targetLang.value;
        this.targetLang.value = temp;

        // 交换文本
        const tempText = this.sourceText.value;
        const resultText = this.translationResult.textContent.replace('翻译结果将显示在这里', '');
        this.sourceText.value = resultText;
        this.translationResult.innerHTML = tempText ? `<p>${tempText}</p>` : '<div class="placeholder">翻译结果将显示在这里</div>';

        // 更新字符数
        this.updateCharCount();
    }

    // 翻译函数
    async translate() {
        const text = this.sourceText.value.trim();
        if (!text) {
            this.showToast('请输入要翻译的文本', 'error');
            return;
        }

        const source = this.sourceLang.value;
        const target = this.targetLang.value;

        // 显示加载状态
        this.translateBtn.classList.add('loading');
        this.translationResult.innerHTML = '<div class="placeholder">翻译中...</div>';

        try {
            const startTime = performance.now();
            
            // 使用免费的翻译API
            const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}`);
            const data = await response.json();
            
            const endTime = performance.now();
            const timeTaken = ((endTime - startTime) / 1000).toFixed(1);
            this.translationTime.textContent = `${timeTaken}s`;

            if (data.responseData && data.responseData.translatedText) {
                this.translationResult.innerHTML = `<p>${data.responseData.translatedText}</p>`;
                
                // 保存到历史记录
                this.saveToHistory(text, data.responseData.translatedText, source, target);
                
                this.showToast('翻译成功', 'success');
            } else {
                this.translationResult.innerHTML = '<div class="placeholder">翻译失败，请重试</div>';
                this.showToast('翻译失败，请重试', 'error');
            }
        } catch (error) {
            console.error('翻译错误:', error);
            this.translationResult.innerHTML = '<div class="placeholder">网络错误，请检查网络连接</div>';
            this.showToast('网络错误，请检查网络连接', 'error');
        } finally {
            this.translateBtn.classList.remove('loading');
        }
    }

    // 复制结果
    copyResult() {
        const resultText = this.translationResult.textContent.replace('翻译结果将显示在这里', '').trim();
        if (!resultText) {
            this.showToast('没有可复制的内容', 'info');
            return;
        }

        navigator.clipboard.writeText(resultText).then(() => {
            this.showToast('复制成功', 'success');
        }).catch(err => {
            console.error('复制失败:', err);
            this.showToast('复制失败，请手动复制', 'error');
        });
    }

    // 清空输入
    clearInput() {
        this.sourceText.value = '';
        this.translationResult.innerHTML = '<div class="placeholder">翻译结果将显示在这里</div>';
        this.updateCharCount();
        this.showToast('已清空输入', 'info');
    }

    // 语音朗读
    speakResult() {
        const resultText = this.translationResult.textContent.replace('翻译结果将显示在这里', '').trim();
        if (!resultText) {
            this.showToast('没有可朗读的内容', 'info');
            return;
        }

        if ('speechSynthesis' in window) {
            const speech = new SpeechSynthesisUtterance(resultText);
            speech.lang = this.targetLang.value === 'zh' ? 'zh-CN' : this.targetLang.value;
            speechSynthesis.speak(speech);
            this.showToast('正在朗读', 'info');
        } else {
            this.showToast('您的浏览器不支持语音朗读', 'error');
        }
    }

    // 语音输入
    speechInput() {
        if ('webkitSpeechRecognition' in window) {
            const recognition = new webkitSpeechRecognition();
            recognition.lang = this.sourceLang.value === 'auto' ? 'zh-CN' : this.sourceLang.value;
            recognition.continuous = false;
            recognition.interimResults = false;

            recognition.onstart = () => {
                this.showToast('正在聆听...', 'info');
            };

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.sourceText.value = transcript;
                this.updateCharCount();
                this.showToast('语音输入成功', 'success');
                // 自动翻译
                this.translate();
            };

            recognition.onerror = () => {
                this.showToast('语音输入失败，请重试', 'error');
            };

            recognition.start();
        } else {
            this.showToast('您的浏览器不支持语音输入', 'error');
        }
    }

    // 上传文档
    uploadDocument() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.txt,.doc,.docx,.pdf';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                this.showToast('文档上传功能开发中', 'info');
            }
        };
        input.click();
    }

    // 拍照翻译
    cameraTranslate() {
        this.showToast('拍照翻译功能开发中', 'info');
    }

    // 分享结果
    shareResult() {
        const resultText = this.translationResult.textContent.replace('翻译结果将显示在这里', '').trim();
        if (!resultText) {
            this.showToast('没有可分享的内容', 'info');
            return;
        }

        if (navigator.share) {
            navigator.share({
                title: '翻译结果',
                text: resultText,
                url: window.location.href
            }).then(() => {
                this.showToast('分享成功', 'success');
            }).catch(err => {
                console.error('分享失败:', err);
                this.showToast('分享失败，请手动复制', 'error');
            });
        } else {
            // 回退方案：复制到剪贴板
            this.copyResult();
            this.showToast('链接已复制到剪贴板', 'info');
        }
    }

    // 收藏功能
    toggleFavorite() {
        const favoriteBtn = document.querySelector('button[title="收藏"]');
        const icon = favoriteBtn.querySelector('i');
        
        if (icon.classList.contains('fa-star-o')) {
            icon.classList.remove('fa-star-o');
            icon.classList.add('fa-star');
            icon.style.color = '#ffc107';
            this.showToast('已收藏', 'success');
        } else {
            icon.classList.remove('fa-star');
            icon.classList.add('fa-star-o');
            icon.style.color = '';
            this.showToast('已取消收藏', 'info');
        }
    }

    // 显示提示框
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }

    // 初始化历史记录
    initHistory() {
        this.history = JSON.parse(localStorage.getItem('translationHistory') || '[]');
    }

    // 保存到历史记录
    saveToHistory(sourceText, targetText, sourceLang, targetLang) {
        const historyItem = {
            id: Date.now(),
            sourceText,
            targetText,
            sourceLang,
            targetLang,
            timestamp: new Date().toISOString()
        };

        this.history.unshift(historyItem);
        // 只保留最近20条记录
        if (this.history.length > 20) {
            this.history = this.history.slice(0, 20);
        }

        localStorage.setItem('translationHistory', JSON.stringify(this.history));
    }

    // 显示历史记录
    toggleHistory() {
        let historyPanel = document.querySelector('.history-panel');
        
        if (historyPanel) {
            historyPanel.remove();
            return;
        }

        historyPanel = document.createElement('div');
        historyPanel.className = 'history-panel';
        
        const historyHeader = document.createElement('div');
        historyHeader.className = 'history-header';
        historyHeader.innerHTML = `
            <h3>翻译历史</h3>
            <button class="history-close"><i class="fa fa-times"></i></button>
        `;

        const historyContent = document.createElement('div');
        historyContent.className = 'history-content';

        if (this.history.length === 0) {
            historyContent.innerHTML = '<div style="padding: 20px; text-align: center; color: #999;">暂无历史记录</div>';
        } else {
            this.history.forEach(item => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <div class="history-source">${item.sourceText.substring(0, 50)}${item.sourceText.length > 50 ? '...' : ''}</div>
                    <div class="history-target">${item.targetText.substring(0, 50)}${item.targetText.length > 50 ? '...' : ''}</div>
                `;
                historyItem.addEventListener('click', () => {
                    this.sourceText.value = item.sourceText;
                    this.sourceLang.value = item.sourceLang;
                    this.targetLang.value = item.targetLang;
                    this.translationResult.innerHTML = `<p>${item.targetText}</p>`;
                    this.updateCharCount();
                    historyPanel.remove();
                });
                historyContent.appendChild(historyItem);
            });
        }

        historyPanel.appendChild(historyHeader);
        historyPanel.appendChild(historyContent);
        document.body.appendChild(historyPanel);

        // 关闭按钮
        historyPanel.querySelector('.history-close').addEventListener('click', () => {
            historyPanel.remove();
        });
    }

    // 初始化主题
    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-mode');
            document.querySelector('.theme-toggle i').className = 'fa fa-sun-o';
        }
    }

    // 切换主题
    toggleTheme() {
        const isDarkMode = document.body.classList.toggle('dark-mode');
        const themeIcon = document.querySelector('.theme-toggle i');
        
        if (isDarkMode) {
            themeIcon.className = 'fa fa-sun-o';
            localStorage.setItem('theme', 'dark');
            this.showToast('已切换到深色模式', 'info');
        } else {
            themeIcon.className = 'fa fa-moon-o';
            localStorage.setItem('theme', 'light');
            this.showToast('已切换到浅色模式', 'info');
        }
    }
}

// 页面切换功能
class PageManager {
    constructor() {
        this.initEvents();
    }

    initEvents() {
        // 导航链接点击事件
        document.querySelectorAll('.nav a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetSection = link.getAttribute('data-section');
                this.switchSection(targetSection);
                
                // 更新导航状态
                document.querySelectorAll('.nav a').forEach(a => a.classList.remove('active'));
                link.classList.add('active');
            });
        });
    }

    switchSection(sectionId) {
        // 隐藏所有部分
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        // 显示目标部分
        document.getElementById(sectionId).classList.add('active');
    }
}

// 词典功能
class Dictionary {
    constructor() {
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.input = document.getElementById('dictionary-input');
        this.searchBtn = document.getElementById('dictionary-search');
        this.result = document.getElementById('dictionary-result');
    }

    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.search());
        this.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.search();
            }
        });
    }

    async search() {
        const word = this.input.value.trim();
        if (!word) {
            this.showToast('请输入单词或短语', 'error');
            return;
        }

        this.searchBtn.classList.add('loading');
        this.result.innerHTML = '<div class="placeholder">查询中...</div>';

        try {
            // 使用免费的词典API
            const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
            const data = await response.json();

            if (data.title === 'No Definitions Found') {
                this.result.innerHTML = '<div class="placeholder">未找到该单词的定义</div>';
                this.showToast('未找到该单词的定义', 'info');
                return;
            }

            let html = '';
            data.forEach(entry => {
                html += `<div class="word-entry">
                    <h3>${entry.word}</h3>
                    ${entry.phonetics.map(phonetic => 
                        phonetic.audio ? `<div class="phonetic">${phonetic.text} <button class="audio-btn" data-audio="${phonetic.audio}"><i class="fa fa-volume-up"></i></button></div>` : 
                        `<div class="phonetic">${phonetic.text}</div>`
                    ).join('')}
                    ${entry.meanings.map(meaning => 
                        `<div class="meaning">
                            <h4>${meaning.partOfSpeech}</h4>
                            <ul>${meaning.definitions.map(def => 
                                `<li>${def.definition}${def.example ? `<span class="example">例: ${def.example}</span>` : ''}</li>`
                            ).join('')}</ul>
                        </div>`
                    ).join('')}
                </div>`;
            });

            this.result.innerHTML = html;

            // 添加音频播放功能
            this.result.querySelectorAll('.audio-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const audioUrl = btn.getAttribute('data-audio');
                    if (audioUrl) {
                        const audio = new Audio(audioUrl);
                        audio.play();
                    }
                });
            });

            this.showToast('查询成功', 'success');
        } catch (error) {
            console.error('词典查询错误:', error);
            this.result.innerHTML = '<div class="placeholder">网络错误，请检查网络连接</div>';
            this.showToast('网络错误，请检查网络连接', 'error');
        } finally {
            this.searchBtn.classList.remove('loading');
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// 例句功能
class Examples {
    constructor() {
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.input = document.getElementById('examples-input');
        this.searchBtn = document.getElementById('examples-search');
        this.result = document.getElementById('examples-result');
    }

    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.search());
        this.input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.search();
            }
        });
    }

    async search() {
        const word = this.input.value.trim();
        if (!word) {
            this.showToast('请输入单词或短语', 'error');
            return;
        }

        this.searchBtn.classList.add('loading');
        this.result.innerHTML = '<div class="placeholder">查询中...</div>';

        try {
            // 使用免费的例句API
            const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|zh`);
            const data = await response.json();

            // 模拟例句数据
            const examples = [
                { source: `I ${word} every day.`, target: `我每天${word}。` },
                { source: `She ${word} very well.`, target: `她${word}得很好。` },
                { source: `They ${word} together.`, target: `他们一起${word}。` },
                { source: `We will ${word} tomorrow.`, target: `我们明天会${word}。` },
                { source: `He has ${word} before.`, target: `他以前${word}过。` }
            ];

            let html = '';
            examples.forEach(example => {
                html += `<div class="example-item">
                    <div class="example-source">${example.source}</div>
                    <div class="example-target">${example.target}</div>
                </div>`;
            });

            this.result.innerHTML = html;
            this.showToast('查询成功', 'success');
        } catch (error) {
            console.error('例句查询错误:', error);
            this.result.innerHTML = '<div class="placeholder">网络错误，请检查网络连接</div>';
            this.showToast('网络错误，请检查网络连接', 'error');
        } finally {
            this.searchBtn.classList.remove('loading');
        }
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// 写作功能
class WritingAssistant {
    constructor() {
        this.initElements();
        this.bindEvents();
    }

    initElements() {
        this.input = document.getElementById('writing-input');
        this.languageSelect = document.getElementById('writing-language');
        this.checkBtn = document.getElementById('writing-check');
        this.result = document.getElementById('writing-result');
    }

    bindEvents() {
        this.checkBtn.addEventListener('click', () => this.check());
    }

    check() {
        const text = this.input.value.trim();
        if (!text) {
            this.showToast('请输入要检查的文本', 'error');
            return;
        }

        this.checkBtn.classList.add('loading');
        this.result.innerHTML = '<div class="placeholder">检查中...</div>';

        // 模拟写作检查
        setTimeout(() => {
            const language = this.languageSelect.value;
            let suggestions = [];

            if (language === 'en') {
                suggestions = [
                    { error: 'Grammar mistake: "he go" should be "he goes"', correction: 'he goes' },
                    { error: 'Spelling mistake: "recieve" should be "receive"', correction: 'receive' },
                    { error: 'Punctuation: Missing comma before "and"', correction: 'Add comma before "and"' }
                ];
            } else {
                suggestions = [
                    { error: '语法错误："他去学校每天" 语序不正确', correction: '他每天去学校' },
                    { error: '用词不当："非常好的" 可以改为 "很好的"', correction: '很好的' },
                    { error: '标点符号：缺少句号', correction: '添加句号' }
                ];
            }

            let html = '';
            if (suggestions.length === 0) {
                html = '<div style="padding: 20px; text-align: center; color: #4caf50;">未发现问题，文章写得很好！</div>';
            } else {
                suggestions.forEach(suggestion => {
                    html += `<div class="writing-suggestion">
                        <div class="suggestion-error">${suggestion.error}</div>
                        <div class="suggestion-correction">建议：${suggestion.correction}</div>
                    </div>`;
                });
            }

            this.result.innerHTML = html;
            this.showToast('检查完成', 'success');
            this.checkBtn.classList.remove('loading');
        }, 1000);
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// AI问答功能
class AIAssistant {
    constructor() {
        this.initElements();
        this.bindEvents();
        this.initChat();
        this.apiKeys = {
            'openai': localStorage.getItem('openaiApiKey') || '',
            'gemini': localStorage.getItem('geminiApiKey') || '',
            'anthropic': localStorage.getItem('anthropicApiKey') || '',
            'huggingface': localStorage.getItem('huggingfaceApiKey') || ''
        };
        this.currentModel = this.modelSelect.value;
        this.initAPIKey();
    }

    initElements() {
        this.chatContainer = document.getElementById('ai-chat');
        this.inputText = document.getElementById('ai-input-text');
        this.sendBtn = document.getElementById('ai-send');
        this.clearBtn = document.getElementById('ai-clear');
        this.modelSelect = document.getElementById('ai-model');
        this.apiKeyInputs = {};
    }

    bindEvents() {
        // 发送按钮点击事件
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        
        // 输入框回车事件
        this.inputText.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // 清空按钮点击事件
        this.clearBtn.addEventListener('click', () => this.clearChat());
        
        // 输入框输入事件，自动调整高度
        this.inputText.addEventListener('input', () => this.adjustInputHeight());
        
        // 模型选择变化事件
        this.modelSelect.addEventListener('change', (e) => {
            this.currentModel = e.target.value;
            this.initAPIKey();
        });
    }

    initAPIKey() {
        const modelConfig = {
            'gpt-3.5': { name: 'OpenAI', keyName: 'openaiApiKey', keyType: 'openai' },
            'gpt-4': { name: 'OpenAI', keyName: 'openaiApiKey', keyType: 'openai' },
            'gemini': { name: 'Google Gemini', keyName: 'geminiApiKey', keyType: 'gemini' },
            'claude': { name: 'Anthropic Claude', keyName: 'anthropicApiKey', keyType: 'anthropic' },
            'huggingface': { name: 'Hugging Face', keyName: 'huggingfaceApiKey', keyType: 'huggingface' }
        };

        const config = modelConfig[this.currentModel] || modelConfig['gpt-3.5'];
        const apiKey = this.apiKeys[config.keyType];

        if (!apiKey) {
            const newApiKey = prompt(`请输入您的${config.name} API密钥：`);
            if (newApiKey) {
                this.apiKeys[config.keyType] = newApiKey;
                localStorage.setItem(config.keyName, newApiKey);
                this.showToast(`${config.name} API密钥已保存`, 'success');
            } else {
                this.showToast(`请输入${config.name} API密钥以使用AI功能`, 'error');
            }
        }
    }

    initChat() {
        // 加载历史聊天记录
        const history = JSON.parse(localStorage.getItem('aiChatHistory') || '[]');
        if (history.length > 0) {
            this.chatContainer.innerHTML = '';
            history.forEach(message => {
                this.addMessage(message.content, message.role);
            });
        }
    }

    async sendMessage() {
        const message = this.inputText.value.trim();
        if (!message) return;

        const modelConfig = {
            'gpt-3.5': { name: 'OpenAI', keyType: 'openai' },
            'gpt-4': { name: 'OpenAI', keyType: 'openai' },
            'gemini': { name: 'Google Gemini', keyType: 'gemini' },
            'claude': { name: 'Anthropic Claude', keyType: 'anthropic' },
            'huggingface': { name: 'Hugging Face', keyType: 'huggingface' }
        };

        const config = modelConfig[this.currentModel] || modelConfig['gpt-3.5'];
        const apiKey = this.apiKeys[config.keyType];

        if (!apiKey) {
            this.initAPIKey();
            return;
        }

        // 添加用户消息
        this.addMessage(message, 'user');
        this.inputText.value = '';
        this.adjustInputHeight();
        this.sendBtn.disabled = true;
        
        // 添加加载状态
        const loadingMessage = this.addLoadingMessage();

        try {
            const response = await this.getAIResponse(message);
            loadingMessage.remove();
            this.addMessage(response, 'assistant');
        } catch (error) {
            loadingMessage.remove();
            this.addMessage(`错误：${error.message}`, 'assistant');
            this.showToast('API调用失败，请检查API密钥', 'error');
        } finally {
            this.sendBtn.disabled = false;
            this.scrollToBottom();
        }
    }

    addLoadingMessage() {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'ai-message assistant loading';
        messageDiv.innerHTML = `
            <div class="message-content">
                <p><i class="fa fa-spinner fa-spin"></i> 正在思考...</p>
            </div>
        `;
        this.chatContainer.appendChild(messageDiv);
        this.scrollToBottom();
        return messageDiv;
    }

    addMessage(content, role) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ${role}`;
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${content}</p>
            </div>
        `;
        this.chatContainer.appendChild(messageDiv);
        this.scrollToBottom();

        // 保存到历史记录
        this.saveToHistory(content, role);
    }

    async getAIResponse(message) {
        switch (this.currentModel) {
            case 'gpt-3.5':
            case 'gpt-4':
                return this.getOpenAIResponse(message);
            case 'gemini':
                return this.getGeminiResponse(message);
            case 'claude':
                return this.getClaudeResponse(message);
            case 'huggingface':
                return this.getHuggingFaceResponse(message);
            default:
                return this.getOpenAIResponse(message);
        }
    }

    async getOpenAIResponse(message) {
        const model = this.currentModel === 'gpt-4' ? 'gpt-4' : 'gpt-3.5-turbo';
        
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKeys.openai}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: 'system', content: '你是一个智能AI助手，善于回答各种问题。' },
                    { role: 'user', content: message }
                ],
                temperature: 0.7,
                max_tokens: 1000
            })
        });

        if (!response.ok) {
            throw new Error(`OpenAI API请求失败: ${response.statusText}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }

    async getGeminiResponse(message) {
        const response = await fetch('https://generativelanguage.googleapis.com/v1/models/gemini-1.0-pro:generateContent?key=' + this.apiKeys.gemini, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: 'user',
                        parts: [
                            { text: '你是一个智能AI助手，善于回答各种问题。\n\n' + message }
                        ]
                    }
                ],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 1000
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API请求失败: ${response.statusText}`);
        }

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    }

    async getClaudeResponse(message) {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': this.apiKeys.anthropic,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-3-opus-20240229',
                messages: [
                    {
                        role: 'user',
                        content: '你是一个智能AI助手，善于回答各种问题。\n\n' + message
                    }
                ],
                temperature: 0.7,
                max_tokens: 1000
            })
        });

        if (!response.ok) {
            throw new Error(`Claude API请求失败: ${response.statusText}`);
        }

        const data = await response.json();
        return data.content[0].text;
    }

    async getHuggingFaceResponse(message) {
        // 使用Hugging Face免费的Llama 3模型
        const response = await fetch('https://api-inference.huggingface.co/models/meta-llama/Meta-Llama-3-8B-Instruct', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.apiKeys.huggingface}`
            },
            body: JSON.stringify({
                inputs: '你是一个智能AI助手，善于回答各种问题。\n\n' + message,
                parameters: {
                    temperature: 0.7,
                    max_new_tokens: 1000
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Hugging Face API请求失败: ${response.statusText}`);
        }

        const data = await response.json();
        return data[0].generated_text;
    }

    clearChat() {
        this.chatContainer.innerHTML = `
            <div class="ai-message system">
                <div class="message-content">
                    <p>你好！我是智能AI助手，有什么可以帮助你的吗？</p>
                </div>
            </div>
        `;
        localStorage.removeItem('aiChatHistory');
    }

    scrollToBottom() {
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
    }

    adjustInputHeight() {
        this.inputText.style.height = 'auto';
        this.inputText.style.height = Math.min(this.inputText.scrollHeight, 150) + 'px';
    }

    saveToHistory(content, role) {
        const history = JSON.parse(localStorage.getItem('aiChatHistory') || '[]');
        history.push({ content, role, timestamp: new Date().toISOString() });
        // 只保留最近50条消息
        if (history.length > 50) {
            history.shift();
        }
        localStorage.setItem('aiChatHistory', JSON.stringify(history));
    }

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new Translator();
    new PageManager();
    new Dictionary();
    new Examples();
    new WritingAssistant();
    new AIAssistant();
});