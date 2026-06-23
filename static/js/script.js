const pdfjsLib = window['pdfjs-dist/build/pdf'];
// pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cloudflare.com';

// Query via class selector to securely support loops containing multiple files
const divContentList = document.querySelectorAll('.divContent');

divContentList.forEach(function(currentDiv) {
    const url = currentDiv.getAttribute("link");
    if (!url) return;

    console.log("link: ", url);

    var loadingTask = pdfjsLib.getDocument({ url: url });
    loadingTask.promise.then(function(pdf) {
        let pages = pdf.numPages; // Secure standard modern object mapping fallback
        const renderTarget = currentDiv.querySelector('.pdf-render-target');

        // FIX: PDF pages are 1-indexed. Loop must begin at 1 up to total page count.
        for (let i = 1; i <= pages; i++) {
            pdf.getPage(i).then(function(page) {
                var scale = 1.5;
                var viewport = page.getViewport({ scale: scale });
                var outputScale = window.devicePixelRatio || 1;
    
                // 1. Structural wrapper package setup
                var pageWrapper = document.createElement("div");
                pageWrapper.className = "pdf-page-wrapper";
                pageWrapper.style.width = Math.floor(viewport.width) + "px";
                pageWrapper.style.height = Math.floor(viewport.height) + "px";
                if (renderTarget) renderTarget.appendChild(pageWrapper);

                // 2. Generate Canvas Element
                var pdfCanvas = document.createElement("canvas");
                var context = pdfCanvas.getContext("2d");
                
                pdfCanvas.width = Math.floor(viewport.width * outputScale);
                pdfCanvas.height = Math.floor(viewport.height * outputScale);
                pdfCanvas.style.width = Math.floor(viewport.width) + "px";
                pdfCanvas.style.height =  Math.floor(viewport.height) + "px";
                
                // Block touch inputs on canvas element so they pass cleanly into text strings underneath
                pdfCanvas.style.pointerEvents = "none"; 
                pageWrapper.appendChild(pdfCanvas);
    
                var transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;
    
                var renderContext = {
                    canvasContext: context,
                    transform: transform,
                    viewport: viewport
                };

                // 3. Render Canvas view pixels
                page.render(renderContext).promise.then(function() {
                    // 4. Create and overlay the interactive selection Text Layer
                    var textLayerDiv = document.createElement("div");
                    textLayerDiv.className = "textLayer";
                    pageWrapper.appendChild(textLayerDiv);

                    // Fetch native string streams embedded directly inside the current PDF context frame
                    return page.getTextContent().then(function(textContent) {
                        // Render standard accessible browser characters overlaying the canvas
                        pdfjsLib.renderTextLayer({
                            textContentSource: textContent,
                            container: textLayerDiv,
                            viewport: viewport,
                            textDivs: []
                        });
                    });
                });
            });
        }
    }).catch(function(error) {
        console.error("Error loading PDF: ", error);
    });
});
