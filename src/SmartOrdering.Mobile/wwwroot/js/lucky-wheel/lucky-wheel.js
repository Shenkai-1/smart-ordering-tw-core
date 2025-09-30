class LuckDrawWheel {
    constructor(canvasId, spinButtonId, orderId, luckyDrawId, callback) {
        this.callback = callback;
        this.spinButton = document.getElementById(spinButtonId);
        this.canvas = document.getElementById(canvasId);
        
        const canvasAspectRatio = 1.0; // 1:1 aspect ratio  
        
        // caclulate the width and height of the canvas and fix it with screen width and height
        
        // calculate thee padding of modal-body with 1rem
        const padding = 16*(1.35)*2; // 1rem = 16px       
        this.canvas.width = window.innerWidth - padding;
        this.canvas.height = this.canvas.width * canvasAspectRatio;

        if (!this.spinButton || !this.canvas) {
            console.error('Wheel elements not found');
            return;
        }

        this.theWheel = null; // Initialize as null, create after loading data
        this.wheelSpinning = false;
        this.winningSlot = null;
        this.audio = new Audio('audio/tick.mp3');  // Use appropriate file path
        this.winingAudio = new Audio('audio/tadaa.mp3');  // Use appropriate file path    

        // TODO: get lucky draw id
        this.orderId = orderId;
        if(!orderId) {
            throw new Error('Parameter orderId is required');
        }
        
        if (!luckyDrawId) {
            this.luckyDrawId = document.getElementById('lucky-draw-id').value;
        } else {
            this.luckyDrawId = luckyDrawId;
        }

        this.initializeWheel();
        this.bindEvents();
    }


    // This function is called when the sound is to be played
    playSound = () => {
        this.audio.pause();
        this.audio.currentTime = 0;
        this.audio.play();
    };

    playWinningSound = () => {
        this.winingAudio.pause();
        this.winingAudio.currentTime = 0;
        this.winingAudio.play();
    };

    async initializeWheel() {
        // Load slot data from API
        const slots = await this.fetchSlotData();

        if (slots) {
            // DEBUG: Set the winning slot to the first slot
            // this.winningSlot = slots[0];

            this.createWheel(slots);
        }
    }

    async fetchSlotData() {
        try {

            if (!this.luckyDrawId || this.luckyDrawId === '00000000-0000-0000-0000-000000000000') {
                console.error('Lucky draw id not found');
                return null;
            }

            const data = await app.api.luckyDraw.getLuckyDraw(this.luckyDrawId);
            if (!data) {
                throw new Error('Failed to fetch slot data');
            }

            return data.winningItems;

        } catch (error) {
            console.error('Error fetching slot data:', error);
            return null;
        }
    }

    mapImageUrl(imageUrl) {
        if (!imageUrl) return null;

        imageUrl = imageUrl.replace('/api/file/image/', '/api/file/thumbnail/');

        if (imageUrl.indexOf('/api/file/thumbnail/') === -1) {
            imageUrl = '/api/file/thumbnail/' + imageUrl;
        }
        return imageUrl;
    }

    mapText(text) {
        if (!text) return null;
        // remove '(' and ')' from text, because it is not supported by winwheel
        return text.replace(/[\(\)]/g, '');
    }

    getRandomColor() {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return this.lightenColor(color, 0.4);
    }

    lightenColor(hex, percent) {
        // Ensure hex is valid
        if (!/^#[0-9A-F]{6}$/i.test(hex)) {
            return hex;  // Return the original color if it's invalid
        }

        // Remove the '#' character
        hex = hex.substring(1);

        // Convert hex to RGB
        let r = parseInt(hex.substring(0, 2), 16);
        let g = parseInt(hex.substring(2, 4), 16);
        let b = parseInt(hex.substring(4, 6), 16);

        // Lighten the color
        r = Math.min(255, Math.floor(r + (255 - r) * percent));
        g = Math.min(255, Math.floor(g + (255 - g) * percent));
        b = Math.min(255, Math.floor(b + (255 - b) * percent));

        // Convert RGB back to hex
        return '#' + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1).toUpperCase();
    }

    createWheel(slots) {
        // Map slots from API to the wheel segments
        const segments = slots.map(slot => ({
            id: this.luckyDrawId,  // Lucky draw id
            pid: slot.productId,   // Product id
            fillStyle: this.getRandomColor(),
            image: this.mapImageUrl(slot.productImage) || null,
            text: this.mapText(slot.productName) || null,
            textFontSize: slot.textFontSize || 11,
            textFillStyle: slot.textFillStyle || '#000000',
            // textLineWidth: 1,
            textMargin: 20
        }));

        // Get the current canvas width and height
        const canvasWidth = this.canvas.width;
        const canvasHeight = this.canvas.height;
        
        // Calculate the new outer radius, assuming you want the wheel to take up 80% of the canvas width
        const scaleFactor = 0.9999;
        const newOuterRadius = Math.min(canvasWidth, canvasHeight) * scaleFactor / 2;

        // Calculate the new inner radius, for example, keeping it proportional to the outer radius
        const innerRadiusScaleFactor = 0.35; // Inner radius is 35% of the outer radius
        const newInnerRadius = newOuterRadius * innerRadiusScaleFactor;

        // Create the Winwheel instance
        this.theWheel = new Winwheel({
            canvasId: this.canvas.id,
            outerRadius: newOuterRadius,
            innerRadius: newInnerRadius,
            textFontSize: 11,
            textOrientation: 'vertical',
            textAlignment: 'outer',
            numSegments: segments.length,
            segments: segments,
            drawMode: 'imageAndText',
            imageOverlay: false,
            drawText: true,
            responsive: true,  // This wheel is responsive!
            animation: {
                type: 'spinToStop',
                duration: 10,
                spins: 3,
                callbackFinished: this.handleResult.bind(this),
                callbackSound: this.playSound.bind(this),
                soundTrigger: 'pin'
            },
            pins: {
                number: segments.length,
                fillStyle: 'silver',
                outerRadius: 4,
            }
        });
    }

    bindEvents() {
        this.spinButton.addEventListener('click', () => this.startSpin());
    }

    async startSpin() {
        if (this.wheelSpinning) {
            return;
        }

        try {
            const result = await this.fetchSpinResult();
            if (!result) {
                throw new Error('Failed to fetch spin result');
            }

            this.winningSlot = result;
            
            
            const winningSegmentIndex = this.findSegmentIndex(result.winningProductId);
            if (winningSegmentIndex === -1) {
                throw new Error('Winning segment not found');
            }

            // Set the winning segment
            this.theWheel.animation.stopAngle = this.calculateStopAngle(winningSegmentIndex);
            this.theWheel.startAnimation();
            this.wheelSpinning = true;

            // disable spin button
            this.spinButton.disabled = true;
            this.spinButton.textContent = 'Spinning...';
        } catch (error) {
            console.error('Error starting spin:', error);
        }
    }

    async fetchSpinResult() {
        try {
            // TODO: need to write new API endpoint to get spin result
            // const response = await fetch(`${this.apiEndpoint}/getSpinResult`);
            // if (!response.ok) {
            //     throw new Error('Failed to fetch spin result');
            // }
            // return await response.json();

            const spinResult = await app.api.luckyDraw.spinTheWheel(this.orderId);
            if (!spinResult) {
                throw new Error('Failed to fetch spin result');
            }
            
            return spinResult;
            
            // return this.winningSlot;
        } catch (error) {
            console.error('Error fetching spin result:', error);
            return null;
        }
    }

    findSegmentIndex(pid) {
        const segments = this.theWheel.segments.filter(segment => segment !== null);
        const seg = segments.findIndex(segment => segment && segment.pid === pid);

        // if seg = -1, then get random segment index
        if (seg === -1) {
            // return Math.floor(Math.random() * this.theWheel.segments.length);
            
            throw new Error('Unexpected error: ERR001');
        }

        return seg;
    }

    // calculateStopAngle(segmentIndex) {
    //     const segmentAngle = 360 / this.theWheel.segments.length;
    //     const randomOffset = Math.random() * segmentAngle;
    //     return 360 - (segmentIndex * segmentAngle + randomOffset);
    // }

    calculateStopAngle(segmentIndex) {
        // Original segments array
        const originalSegments = this.theWheel.segments;

        // Map segmentIndex to filtered segments
        const segments = originalSegments.filter(segment => segment !== null);
        const totalSegments = segments.length;

        // Ensure segmentIndex corresponds to the filtered list
        const filteredIndex = segments.findIndex((segment, index) => originalSegments[index] !== null && index === segmentIndex);

        if (filteredIndex === -1) {
            throw new Error(`Invalid segmentIndex: ${segmentIndex}. No matching segment found.`);
        }

        // Validate the filtered index
        if (filteredIndex < 0 || filteredIndex >= totalSegments) {
            throw new Error(`Invalid segmentIndex: ${filteredIndex}. Must be between 0 and ${totalSegments - 1}`);
        }

        // Calculate the angle of each segment
        const segmentAngle = 360 / totalSegments;

        // Use the zero-based filtered index directly
        const targetAngle = filteredIndex * (segmentAngle + 1); // Add 1 to prevent overlap
        const centerOffset = segmentAngle / 2;

        // Align stop angle with the center of the selected segment
        return (targetAngle + centerOffset) - 360;
    }

    /**
     * Create fireworks effect
     */
    fireworkEffect() {
        const duration = 3 * 1000; // 3 seconds
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti(
                Object.assign({}, defaults, { particleCount, origin: { x: Math.random(), y: Math.random() - 0.2 } })
            );
        }, 250);
    }

    /**
     * Handle the result of the spin
     * @param indicatedSegment
     */
    handleResult(indicatedSegment) {
        
        const $this = this;
        
        this.playWinningSound(); // Play winning sound
        
        // Make sure indicatedSegment is same as winning segment
        if (indicatedSegment.pid !== this.winningSlot.winningProductId) {
            // console.error('Unexpected error: ERR002');
            // return;
        }
        
        // Hide the button
        this.spinButton.classList.add('d-none');
        // alert(`You won: ${indicatedSegment.text}`);
        // abp.message.success("You have won \r\n" + indicatedSegment.text);
        const imageUrl = indicatedSegment.image ? indicatedSegment.image.replace('/api/file/thumbnail/', '/api/file/image/') : null;
        
        Swal.fire({
            title: "Congratulations!",
            text: "You have won \n" + indicatedSegment.text,
            imageUrl: imageUrl ?? indicatedSegment.image,
            // imageWidth: 400,
            // imageHeight: 'auto',
            imageAlt: indicatedSegment.text,
            customClass: {
                image: 'winning-item-image rounded-circle'
            }, 
            didOpen: () => {
                // Create the fireworks effect
                this.fireworkEffect();
            },
            willClose: () => {
                console.log('Modal will close!');
                // Add your custom logic here
                
                // call the callback function
                if ($this.callback && typeof $this.callback === 'function') {
                    // $this.callback({
                    //     luckyDrawId: indicatedSegment.id,
                    //     productId: indicatedSegment.pid,
                    //     productName: indicatedSegment.text,
                    //     productImage: imageUrl
                    // });
                    
                    $this.callback($this.winningSlot);
                }
            }
        });
        
        // .end
    }
}