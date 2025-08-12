// ImagiAI - Advanced AI Generation Platform with Working Gemini API
class ImagiAI {
    constructor() {
        this.apiKey = 'AIzaSyCq7YdY34MiDaieRuOylj6eNIDKJ84lKis';
        this.apiEndpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview-image-generation:generateContent';
        this.currentTab = 'text-to-image';
        this.isGenerating = false;
        this.generatedImages = [];
        this.uploadedImage = null;
        this.apiTested = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupTabSwitching();
        this.setupSmoothScrolling();
        this.setupMobileMenu();
        this.initializeParticles();
        this.setupFormValidation();
        this.addTestAPIButton();
        this.addExamplePrompts();
    }

    addTestAPIButton() {
        const generateBtn = document.getElementById('generate-image');
        if (generateBtn && generateBtn.parentNode) {
            const testBtn = document.createElement('button');
            testBtn.className = 'btn btn--outline btn--full-width';
            testBtn.id = 'test-api';
            testBtn.innerHTML = '<i class="fas fa-flask"></i> Test API Connection';
            testBtn.style.marginTop = '12px';
            testBtn.type = 'button'; // Prevent form submission
            
            generateBtn.parentNode.insertBefore(testBtn, generateBtn.nextSibling);
            
            testBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.testAPIConnection();
            });

            console.log('Test API button added successfully');
        } else {
            console.error('Could not find generate button to add test API button');
        }
    }

    async testAPIConnection() {
        const testBtn = document.getElementById('test-api');
        if (!testBtn) return;

        const originalContent = testBtn.innerHTML;
        testBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing...';
        testBtn.disabled = true;

        try {
            console.log('Testing API connection...');
            
            const response = await fetch(this.apiEndpoint, {
                method: 'POST',
                headers: {
                    'x-goog-api-key': this.apiKey,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [
                            { text: "A simple red apple on a white background, photorealistic" }
                        ]
                    }],
                    generationConfig: {
                        responseModalities: ["TEXT", "IMAGE"]
                    }
                })
            });

            console.log('API Response status:', response.status);
            
            if (response.ok) {
                const data = await response.json();
                console.log('API Test Response:', data);
                
                if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                    this.apiTested = true;
                    this.showToast('✅ API connection successful! You can now generate images.', 'success');
                } else {
                    throw new Error('Invalid response format');
                }
            } else {
                const errorText = await response.text();
                console.error('API Error Response:', errorText);
                throw new Error(`API Error: ${response.status} - ${response.statusText}`);
            }
        } catch (error) {
            console.error('API Test failed:', error);
            this.showToast(`❌ API Test failed: ${error.message}`, 'error');
        } finally {
            testBtn.innerHTML = originalContent;
            testBtn.disabled = false;
        }
    }

    setupEventListeners() {
        // Hero CTA button
        const heroCTA = document.getElementById('hero-cta');
        if (heroCTA) {
            heroCTA.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Hero CTA clicked');
                this.scrollToSection('generation');
            });
        }

        // Feature cards navigation
        document.querySelectorAll('.feature__card').forEach(card => {
            const featureBtn = card.querySelector('.feature__btn');
            if (featureBtn && !featureBtn.disabled) {
                featureBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const feature = card.dataset.feature;
                    console.log('Feature card clicked:', feature);
                    this.switchToTab(feature);
                    this.scrollToSection('generation');
                });
            }
        });

        // Generate buttons for all tabs
        const generateImageBtn = document.getElementById('generate-image');
        if (generateImageBtn) {
            generateImageBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Generate image button clicked');
                this.generateImage();
            });
        }

        // Modal functionality
        this.setupModal();

        console.log('Event listeners setup complete');
    }

    addExamplePrompts() {
        const promptTextarea = document.getElementById('image-prompt');
        if (!promptTextarea) return;

        const examplePrompts = [
            "A majestic dragon soaring through a sunset sky with golden clouds",
            "A futuristic cityscape at night with neon lights reflecting on wet streets",
            "A serene Japanese garden with cherry blossoms and a small bridge",
            "A portrait of a wise old wizard with a long white beard and magical staff",
            "A cute robot sitting in a field of colorful wildflowers",
            "A steampunk airship flying above Victorian-era buildings"
        ];

        // Remove any existing example prompts
        const existingExamples = promptTextarea.parentNode.querySelector('.example-prompts');
        if (existingExamples) {
            existingExamples.remove();
        }

        const examplesContainer = document.createElement('div');
        examplesContainer.className = 'example-prompts';
        examplesContainer.style.cssText = `
            margin-top: 12px;
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
        `;

        const label = document.createElement('div');
        label.style.cssText = `
            width: 100%;
            font-size: 12px;
            color: var(--color-gray-400);
            margin-bottom: 8px;
            font-weight: 500;
        `;
        label.textContent = '💡 Example prompts:';

        examplesContainer.appendChild(label);

        examplePrompts.forEach((prompt, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn btn--sm btn--outline';
            btn.textContent = `Example ${index + 1}`;
            btn.style.cssText = `
                font-size: 11px;
                padding: 4px 8px;
                margin: 2px;
            `;
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                promptTextarea.value = prompt;
                promptTextarea.focus();
                console.log('Example prompt selected:', prompt);
            });
            examplesContainer.appendChild(btn);
        });

        promptTextarea.parentNode.appendChild(examplesContainer);
        console.log('Example prompts added');
    }

    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            console.log('Scrolling to section:', sectionId);
            const headerHeight = document.querySelector('.header')?.offsetHeight || 80;
            const elementPosition = section.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerHeight - 20;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        } else {
            console.error('Section not found:', sectionId);
        }
    }

    setupTabSwitching() {
        const tabButtons = document.querySelectorAll('.tab__btn');
        
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const tabId = btn.dataset.tab;
                console.log('Tab button clicked:', tabId);
                this.switchToTab(tabId);
            });
        });

        console.log('Tab switching setup complete');
    }

    switchToTab(tabId) {
        console.log('Switching to tab:', tabId);
        
        // Show coming soon for video features
        if (tabId === 'video-generation' || tabId === 'image-to-video') {
            this.showToast('🚀 Video features coming soon! Focus on text-to-image for now.', 'info');
            
            // Still switch the tab to show the coming soon content
            document.querySelectorAll('.tab__btn').forEach(btn => {
                btn.classList.remove('tab__btn--active');
            });
            
            const activeBtn = document.querySelector(`[data-tab="${tabId}"]`);
            if (activeBtn) {
                activeBtn.classList.add('tab__btn--active');
            }

            document.querySelectorAll('.tab__content').forEach(content => {
                content.classList.remove('tab__content--active');
            });
            
            const activeContent = document.getElementById(tabId);
            if (activeContent) {
                activeContent.classList.add('tab__content--active');
            }

            this.currentTab = tabId;
            return;
        }

        // Update active tab button
        document.querySelectorAll('.tab__btn').forEach(btn => {
            btn.classList.remove('tab__btn--active');
        });
        
        const activeBtn = document.querySelector(`[data-tab="${tabId}"]`);
        if (activeBtn) {
            activeBtn.classList.add('tab__btn--active');
        }

        // Update active tab content
        document.querySelectorAll('.tab__content').forEach(content => {
            content.classList.remove('tab__content--active');
        });
        
        const activeContent = document.getElementById(tabId);
        if (activeContent) {
            activeContent.classList.add('tab__content--active');
        }

        this.currentTab = tabId;
        console.log('Tab switched to:', tabId);
    }

    async generateImage() {
        if (this.isGenerating) {
            console.log('Generation already in progress, skipping');
            return;
        }

        const prompt = document.getElementById('image-prompt')?.value.trim();
        console.log('Generate image called with prompt:', prompt);

        if (!prompt) {
            this.showToast('Please enter a description for your image', 'error');
            return;
        }

        if (prompt.length < 3) {
            this.showToast('Please enter a more detailed description', 'error');
            return;
        }

        this.isGenerating = true;
        this.showLoading('image');

        try {
            // Get generation settings
            const style = document.getElementById('image-style')?.value || 'photorealistic';
            const ratio = document.getElementById('image-ratio')?.value || '1:1';
            const quality = document.getElementById('image-quality')?.value || 'standard';

            // Enhanced prompt with style and quality
            const enhancedPrompt = this.buildEnhancedPrompt(prompt, style, quality, ratio);
            console.log('Generating image with enhanced prompt:', enhancedPrompt);

            // Make actual API call
            const images = await this.callGeminiImageAPI(enhancedPrompt);
            
            if (images && images.length > 0) {
                this.displayGeneratedImages(images);
                this.showToast(`✅ Generated ${images.length} image(s) successfully!`, 'success');
            } else {
                throw new Error('No images generated');
            }

        } catch (error) {
            console.error('Generation error:', error);
            this.showToast(`❌ Failed to generate image: ${error.message}`, 'error');
        } finally {
            this.isGenerating = false;
            this.hideLoading('image');
        }
    }

    buildEnhancedPrompt(basePrompt, style, quality, ratio) {
        let enhancedPrompt = basePrompt;

        // Add style guidance
        const stylePrompts = {
            'photorealistic': ', photorealistic, highly detailed, professional photography',
            'digital-art': ', digital art, vibrant colors, artistic composition',
            'oil-painting': ', oil painting style, classical art, painterly texture',
            'watercolor': ', watercolor painting, soft colors, artistic brush strokes',
            'anime': ', anime style, manga art, Japanese animation',
            'cartoon': ', cartoon style, animated, colorful illustration',
            'abstract': ', abstract art, modern artistic interpretation',
            'minimalist': ', minimalist design, clean and simple composition'
        };

        if (stylePrompts[style]) {
            enhancedPrompt += stylePrompts[style];
        }

        // Add quality guidance
        const qualityPrompts = {
            'standard': ', good quality',
            'hd': ', high definition, crisp details',
            'uhd': ', ultra high definition, maximum detail, 4K quality'
        };

        if (qualityPrompts[quality]) {
            enhancedPrompt += qualityPrompts[quality];
        }

        // Add aspect ratio guidance
        if (ratio !== '1:1') {
            enhancedPrompt += `, ${ratio} aspect ratio`;
        }

        return enhancedPrompt;
    }

    async callGeminiImageAPI(prompt) {
        try {
            console.log('Making API request to:', this.apiEndpoint);
            console.log('Using API key:', this.apiKey ? `${this.apiKey.substring(0, 10)}...` : 'NOT SET');
            
            const requestBody = {
                contents: [{
                    parts: [
                        { text: prompt }
                    ]
                }],
                generationConfig: {
                    responseModalities: ["TEXT", "IMAGE"]
                }
            };
            
            console.log('Request body:', JSON.stringify(requestBody, null, 2));
            
            const response = await fetch(this.apiEndpoint, {
                method: 'POST',
                headers: {
                    'x-goog-api-key': this.apiKey,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            console.log('API Response status:', response.status);
            console.log('API Response headers:', Object.fromEntries(response.headers.entries()));

            if (!response.ok) {
                const errorText = await response.text();
                console.error('API Error Details:', errorText);
                throw new Error(`API Error: ${response.status} - ${response.statusText}. ${errorText}`);
            }

            const data = await response.json();
            console.log('API Response data:', data);

            // Extract images from response
            const images = [];
            if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
                for (const part of data.candidates[0].content.parts) {
                    if (part.inlineData && part.inlineData.data) {
                        const imageId = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                        const imageUrl = `data:image/png;base64,${part.inlineData.data}`;
                        
                        images.push({
                            id: imageId,
                            url: imageUrl,
                            prompt: prompt,
                            timestamp: new Date().toISOString(),
                            base64: part.inlineData.data
                        });

                        console.log('Image extracted:', imageId);
                    }
                }
            }

            if (images.length === 0) {
                console.warn('No images found in response. Full response:', data);
                throw new Error('No images found in API response. The API may have returned only text or an error.');
            }

            return images;

        } catch (error) {
            console.error('Gemini API call failed:', error);
            throw error;
        }
    }

    displayGeneratedImages(images) {
        const resultsGrid = document.getElementById('image-results');
        const placeholder = document.getElementById('image-placeholder');
        const resultsContainer = document.querySelector('#text-to-image .generation__results');
        
        if (!resultsGrid || !resultsContainer) {
            console.error('Results grid or container not found');
            return;
        }

        console.log('Displaying', images.length, 'images');

        // Hide placeholder if it exists
        if (placeholder) {
            placeholder.style.display = 'none';
        }
        
        // Clear previous results and show grid
        resultsGrid.innerHTML = '';
        resultsGrid.style.display = 'grid';
        
        // Make sure the results container is visible
        resultsContainer.style.display = 'flex';
        resultsContainer.style.alignItems = 'flex-start';
        resultsContainer.style.justifyContent = 'flex-start';

        images.forEach((image, index) => {
            const imageElement = this.createImageElement(image);
            resultsGrid.appendChild(imageElement);
            
            // Add a small delay to show images appearing progressively
            setTimeout(() => {
                imageElement.style.opacity = '0';
                imageElement.style.transform = 'scale(0.8)';
                imageElement.style.transition = 'all 0.3s ease-out';
                
                requestAnimationFrame(() => {
                    imageElement.style.opacity = '1';
                    imageElement.style.transform = 'scale(1)';
                });
            }, index * 200);
        });

        // Store generated images
        this.generatedImages.push(...images);
        
        console.log('Total generated images:', this.generatedImages.length);
    }

    createImageElement(image) {
        const div = document.createElement('div');
        div.className = 'result__item';
        div.innerHTML = `
            <img src="${image.url}" alt="Generated image" class="result__image" loading="lazy">
            <div class="result__actions">
                <button class="btn btn--sm result__btn" onclick="window.imagiAI.previewImage('${image.id}')" title="Preview">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn--sm result__btn" onclick="window.imagiAI.downloadImage('${image.id}')" title="Download">
                    <i class="fas fa-download"></i>
                </button>
                <button class="btn btn--sm result__btn" onclick="window.imagiAI.copyPrompt('${image.id}')" title="Copy Prompt">
                    <i class="fas fa-copy"></i>
                </button>
            </div>
        `;

        // Add click event for preview
        const img = div.querySelector('.result__image');
        img.addEventListener('click', () => this.previewImage(image.id));

        // Handle image load errors
        img.addEventListener('error', (e) => {
            console.error('Failed to load image:', image.url);
            console.error('Image error event:', e);
        });

        return div;
    }

    previewImage(imageId) {
        const image = this.generatedImages.find(img => img.id === imageId);
        if (!image) return;

        const modal = document.getElementById('image-modal');
        const modalImage = modal.querySelector('.modal__image');
        const downloadBtn = modal.querySelector('.modal__download');

        modalImage.src = image.url;
        downloadBtn.onclick = () => this.downloadImage(imageId);

        this.showModal('image-modal');
    }

    async downloadImage(imageId) {
        const image = this.generatedImages.find(img => img.id === imageId);
        if (!image) return;

        try {
            // Convert base64 to blob for download
            if (image.base64) {
                const byteCharacters = atob(image.base64);
                const byteNumbers = new Array(byteCharacters.length);
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'image/png' });
                
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `imagiai_${image.id}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            } else {
                // Fallback to opening in new tab
                const a = document.createElement('a');
                a.href = image.url;
                a.download = `imagiai_${image.id}.png`;
                a.target = '_blank';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
            }
            
            this.showToast('✅ Download started!', 'success');
        } catch (error) {
            console.error('Download error:', error);
            this.showToast('❌ Download failed. Please try right-clicking and saving the image.', 'error');
        }
    }

    copyPrompt(imageId) {
        const image = this.generatedImages.find(img => img.id === imageId);
        if (!image) return;

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(image.prompt).then(() => {
                this.showToast('✅ Prompt copied to clipboard!', 'success');
            }).catch(() => {
                this.showToast('❌ Failed to copy prompt', 'error');
            });
        } else {
            // Fallback for older browsers
            const textArea = document.createElement("textarea");
            textArea.value = image.prompt;
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                this.showToast('✅ Prompt copied to clipboard!', 'success');
            } catch (err) {
                this.showToast('❌ Failed to copy prompt', 'error');
            }
            document.body.removeChild(textArea);
        }
    }

    showLoading(type) {
        const loadingContainer = document.querySelector(`#${type}-loading`);
        const placeholder = document.querySelector(`#${type}-placeholder`);
        const resultsGrid = document.querySelector(`#${type}-results`);
        
        console.log('Showing loading for type:', type);
        
        if (placeholder) {
            placeholder.style.display = 'none';
        }
        
        if (loadingContainer) {
            loadingContainer.classList.remove('hidden');
            loadingContainer.style.display = 'flex';
        }
        
        if (resultsGrid) {
            resultsGrid.style.display = 'none';
        }

        // Disable generate buttons
        this.updateButtonState(type, true);
    }

    hideLoading(type) {
        const loadingContainer = document.querySelector(`#${type}-loading`);
        const placeholder = document.querySelector(`#${type}-placeholder`);
        
        console.log('Hiding loading for type:', type);
        
        if (loadingContainer) {
            loadingContainer.classList.add('hidden');
            loadingContainer.style.display = 'none';
        }

        // For image type, don't show placeholder if we have results
        if (type === 'image' && this.generatedImages.length === 0) {
            if (placeholder) {
                placeholder.style.display = 'flex';
            }
        }

        // Re-enable generate buttons
        this.updateButtonState(type, false);
    }

    updateButtonState(type, isLoading) {
        const buttonMap = {
            'image': 'generate-image',
            'video': 'generate-video',
            'i2v': 'create-video'
        };
        
        const buttonId = buttonMap[type];
        const button = document.getElementById(buttonId);
        
        if (!button) return;
        
        if (isLoading) {
            button.disabled = true;
            button.dataset.originalContent = button.innerHTML;
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
        } else {
            button.disabled = false;
            if (button.dataset.originalContent) {
                button.innerHTML = button.dataset.originalContent;
                delete button.dataset.originalContent;
            }
        }
    }

    setupModal() {
        const modal = document.getElementById('image-modal');
        const closeBtn = modal?.querySelector('.modal__close');
        const overlay = modal?.querySelector('.modal__overlay');

        if (!modal) return;

        // Close button
        closeBtn?.addEventListener('click', () => this.hideModal('image-modal'));

        // Overlay click
        overlay?.addEventListener('click', () => this.hideModal('image-modal'));

        // Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
                this.hideModal('image-modal');
            }
        });
    }

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }
    }

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = '';
        }
    }

    showToast(message, type = 'info') {
        const toast = document.getElementById('toast');
        const icon = toast.querySelector('.toast__icon');
        const messageEl = toast.querySelector('.toast__message');

        // Set icon based on type
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle'
        };

        icon.className = `toast__icon ${icons[type]}`;
        messageEl.textContent = message;
        toast.className = `toast toast--${type}`;

        // Show toast
        toast.classList.remove('hidden');

        // Auto hide after 5 seconds for longer messages
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 5000);
    }

    setupSmoothScrolling() {
        // Navigation links
        document.querySelectorAll('.nav__link').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    e.stopPropagation();
                    const targetId = href.substring(1);
                    this.scrollToSection(targetId);
                }
            });
        });

        // All other anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                if (href && href !== '#') {
                    e.preventDefault();
                    e.stopPropagation();
                    const targetId = href.substring(1);
                    this.scrollToSection(targetId);
                }
            });
        });

        console.log('Smooth scrolling setup complete');
    }

    setupMobileMenu() {
        const toggle = document.getElementById('nav-toggle');
        const menu = document.querySelector('.nav__menu');

        if (!toggle || !menu) return;

        toggle.addEventListener('click', () => {
            menu.classList.toggle('nav__menu--open');
            
            const icon = toggle.querySelector('i');
            if (menu.classList.contains('nav__menu--open')) {
                icon.className = 'fas fa-times';
            } else {
                icon.className = 'fas fa-bars';
            }
        });

        // Close menu when clicking on links
        menu.querySelectorAll('.nav__link').forEach(link => {
            link.addEventListener('click', () => {
                menu.classList.remove('nav__menu--open');
                toggle.querySelector('i').className = 'fas fa-bars';
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!menu.contains(e.target) && !toggle.contains(e.target) && menu.classList.contains('nav__menu--open')) {
                menu.classList.remove('nav__menu--open');
                toggle.querySelector('i').className = 'fas fa-bars';
            }
        });

        console.log('Mobile menu setup complete');
    }

    setupFormValidation() {
        // Real-time validation for textareas
        document.querySelectorAll('.generation__prompt').forEach(textarea => {
            textarea.addEventListener('input', () => {
                const charCount = textarea.value.length;
                if (charCount > 1000) {
                    textarea.style.borderColor = '#ff5757';
                    this.showToast('Prompt is too long. Please keep it under 1000 characters.', 'error');
                } else if (charCount > 0) {
                    textarea.style.borderColor = '';
                }
            });
        });

        console.log('Form validation setup complete');
    }

    initializeParticles() {
        // Create floating particles for hero section
        const heroParticles = document.querySelector('.hero__particles');
        if (!heroParticles) return;

        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 2}px;
                height: ${Math.random() * 4 + 2}px;
                background: rgba(108, 92, 231, ${Math.random() * 0.5 + 0.2});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: floatParticle ${Math.random() * 20 + 10}s linear infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            heroParticles.appendChild(particle);
        }

        // Add CSS animation for particles
        if (!document.getElementById('particle-styles')) {
            const style = document.createElement('style');
            style.id = 'particle-styles';
            style.textContent = `
                @keyframes floatParticle {
                    0% { transform: translateY(0px) rotate(0deg); opacity: 0; }
                    10% { opacity: 1; }
                    90% { opacity: 1; }
                    100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }

        console.log('Particles initialized');
    }

    // Error handling
    handleError(error, context = 'Unknown') {
        console.error(`Error in ${context}:`, error);
        this.showToast('An unexpected error occurred. Please try again.', 'error');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing ImagiAI');
    
    // Create global instance
    window.imagiAI = new ImagiAI();
    
    // Add scroll effects for header
    let lastScrollY = window.scrollY;
    
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        const currentScrollY = window.scrollY;
        
        if (currentScrollY > 100) {
            header.style.background = 'rgba(26, 26, 46, 0.95)';
            header.style.borderBottom = '1px solid rgba(108, 92, 231, 0.2)';
        } else {
            header.style.background = 'rgba(26, 26, 46, 0.9)';
            header.style.borderBottom = '1px solid rgba(255, 255, 255, 0.1)';
        }
        
        lastScrollY = currentScrollY;
    });

    // Add intersection observer for animations
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.8s ease-out forwards';
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { 
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe elements for animation
    document.querySelectorAll('.feature__card, .step__card, .pricing__card, .testimonial__card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        observer.observe(el);
    });

    // Add CSS for fade in animation
    if (!document.getElementById('animation-styles')) {
        const style = document.createElement('style');
        style.id = 'animation-styles';
        style.textContent = `
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            .example-prompts .btn {
                margin: 2px;
            }
        `;
        document.head.appendChild(style);
    }

    console.log('ImagiAI initialization complete');
});

// Global error handler
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    if (window.imagiAI) {
        window.imagiAI.showToast('An unexpected error occurred', 'error');
    }
});

// Performance monitoring
window.addEventListener('load', () => {
    const loadTime = performance.now();
    console.log(`Page loaded in ${loadTime.toFixed(2)}ms`);
});

// Prevent form submission on Enter key in textareas (allow only Shift+Enter for new lines)
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName === 'TEXTAREA' && !e.shiftKey) {
        e.preventDefault();
        // Trigger generation based on current tab
        if (window.imagiAI) {
            const currentTab = window.imagiAI.currentTab;
            if (currentTab === 'text-to-image') {
                window.imagiAI.generateImage();
            }
        }
    }
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ImagiAI;
}