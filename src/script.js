
document.addEventListener('DOMContentLoaded', function() {
    // const webComponentsSupported = 'customElements' in window;
    const webComponentsSupported = false;

    if (!webComponentsSupported) {
        var loadingDiv = document.getElementById('loading');
        if (loadingDiv) {
            loadingDiv.innerHTML = '';
            var errorImage = document.createElement('img');
            errorImage.src = 'images/error-x.png';
            errorImage.alt = 'Error';
            var h2 = document.createElement('h2');
            h2.style.color = '#ff0000';
            h2.textContent = 'Incompatible Web Browser';
            var p = document.createElement('p');
            p.innerHTML = 'This web browser is not supported. <strong>Please use a recent version of Chrome, Firefox or Safari.</strong>';
            loadingDiv.appendChild(errorImage);
            loadingDiv.appendChild(h2);
            loadingDiv.appendChild(p);
        }
        return;
    }

    var loadingDiv = document.getElementById('loading');
    if (loadingDiv) {
        loadingDiv.style.display = 'none';
    }

    
});