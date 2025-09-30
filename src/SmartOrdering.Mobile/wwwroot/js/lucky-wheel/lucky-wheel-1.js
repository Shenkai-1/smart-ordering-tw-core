class LuckDrawWheel {
    constructor(canvasId, spinButtonId) {
        this.canvas = document.getElementById(canvasId);
        this.spinButton = document.getElementById(spinButtonId);
        this.wheel = null;
        this.wheelSpinning = false;

        // Make sure all required elements are present
        if (!this.spinButton || !this.canvas) {
            console.error('Wheel elements not found');
            return;
        }

        // Bind events
        this.spinButton.addEventListener('click', () => this.startSpin());

        // Initialize the wheel when needed (e.g., when the modal is opened)
    }

    async initializeWheel() {
        if (this.wheel) return;  // Prevent reinitializing the wheel if already initialized.

        const $this = this;

        const audio = new Audio('audio/tick.mp3');  // Use appropriate file path

        // This function is called when the sound is to be played
        const playSound = () => {
            audio.pause();
            audio.currentTime = 0;
            audio.play();
        };

        $this.wheel = null;

        // Fetch slot data
        async function loadSlotData() {
            try {
                // id="lucky-draw-id"
                const luckyDrawId = document.getElementById('lucky-draw-id').value;
                                
                if (!luckyDrawId || luckyDrawId === '00000000-0000-0000-0000-000000000000') {
                    console.error('Lucky draw id not found');
                    
                    // TODO: need return callback to handle this error
                    
                    return;
                }
                
                const data = await app.api.luckyDraw.getLuckyDraw(luckyDrawId);
                updateWheel(data);
            } catch (error) {
                console.error('Error fetching slot data:', error);
            }
        }

        // random color generator
        function getRandomColor() {
            const letters = '0123456789ABCDEF';
            let color = '#';
            for (let i = 0; i < 6; i++) {
                color += letters[Math.floor(Math.random() * 16)];
            }
            return lightenColor(color, 0.4);
        }

        function lightenColor(hex, percent) {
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

        // mapping imageurl
        function mapImageUrl(imageUrl) {
            if (!imageUrl) return null;
            
            imageUrl = imageUrl.replace('/image/', '/thumbnail/');
            return imageUrl;
        }
        
        // mapping text
        function mapText(text) {
            if (!text) return null;
            // remove '(' and ')' from text, because it is not supported by winwheel
            return text.replace(/[\(\)]/g, '');
        }
        
        // create segment image
        const segmentImageData = new Image();
        segmentImageData.width = 50;
        segmentImageData.height = 50;

        function updateWheel(data) {

            const segments = data.winningItems.map(item => ({
                fillStyle: item.fillStyle || getRandomColor(),
                image: mapImageUrl(item.productImage) || null,
                imgData: segmentImageData,
                text: item.text || mapText(item.productName) || null,
                textFontSize: item.textFontSize || 12,
                textFillStyle: item.textFillStyle || '#000000',
                textLineWidth: 1,
                textMargin: 20
            })).filter(item => item.text !== null);

            $this.wheel = new Winwheel({
                'canvasId': $this.canvas.id,
                'outerRadius': 212,        // Set outer radius so wheel fits inside the background.
                'innerRadius': 75,         // Make wheel hollow so segments don't go all way to center.
                'textFontSize': 12,        // Set default font size for the segments.
                'textOrientation': 'vertical', // Make text vertical.
                'textAlignment': 'outer',  // Align text to outside of wheel.
                'numSegments': segments.length,
                'segments': segments,
                'drawMode': 'imageAndText',
                'imageOverlay': true,
                'drawText': true,
                'responsive': true,  // This wheel is responsive!
                'animation': {
                    'type': 'spinToStop',
                    'duration': 10,
                    'spins': 3,
                    'callbackFinished': $this.alertPrize,
                    'callbackSound': playSound,
                    'soundTrigger': 'pin'
                },
                'pins': {
                    'number': 24,
                    'fillStyle': 'silver',
                    'outerRadius': 4
                }
            });

            $this.wheel.draw();
        }


        // Initialize the wheel
        await loadSlotData();

    }


    startSpin() {
        if (!this.wheel) return;

        // Ensure that spinning can't be clicked again while already running
        if (!this.wheelSpinning) {
            // Begin the spin animation
            this.wheel.startAnimation();
            this.wheelSpinning = true;
        }
    }

    resetWheel() {
        if (!this.wheel) return;

        // Stop the animation and reset wheel
        this.wheel.stopAnimation(false); // Stop the animation
        this.wheel.rotationAngle = 0;    // Reset the wheel angle to 0 degrees
        this.wheel.draw();               // Render changes to the wheel

        // Allow the wheel to be spun again
        this.wheelSpinning = false;
    }

    alertPrize(indicatedSegment) {
        abp.message.success("You have won \r\n" + indicatedSegment.text);
    }
}
