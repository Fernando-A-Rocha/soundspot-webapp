// Strings containing _html will be rendered as HTML, otherwise they will be rendered as textContent.
const translations = {
    en: {
        'CurrLanguageName': "EN",
        'Error': "Error",
        'Attention': "Attention",
        'Close': "Close",
        'Start': "Start",
        'location-not-accurate': "WARNING: Your geolocation is not accurate enough ({ACCURACY}m), likely due to poor GPS signal.",
        'unable-to-get-location': "The web browser was unable to get your location. Please allow geolocation and refresh the page.",
        'Incompatible Web Browser': "Incompatible Web Browser",
        'browser-not-supported_html': "This web browser is not supported. <strong>Please use a recent version of Chrome, Firefox or Safari.</strong>",
        'Location accuracy: ': "Accuracy of your geolocation: ",
        'About': "About",
        'About SoundSpot': "About SoundSpot",
        'Credits': "Credits",
        'Contact Us': "Contact Us",
        'credits-text_html': `
            <strong>SoundSpot</strong> (this <em>web app</em>) is a work-in-progress prototype developed by <a href=\"https://frocha.net\" target=\"_blank\">Fernando Rocha</a>
            (final year student of the <strong>Master in Informatics and Computing Engineering</strong>
            at the <a href=\"https://www.up.pt/feup/en/\" target=\"_blank\">Faculty of Engineering of the
            University of Porto</a>) in the context of his Master's thesis with the help of the
            <a href=\"https://web.fe.up.pt/~gig/site/\" target=\"_blank\">Graphics, Interaction and Games (GIG) Group</a>.
        `,
        'Tutorial': "Tutorial",
        'tutorial-text_html': "<em>Coming soon...</em>",
        'Stop': "Stop",
        'Stop Playing': "Stop Playing",
        'Back': "Back",
        'stop_playing_confirm_html': `
            <h5>Confirmation</h5>
            <p>You are about to cancel the current game. Are you sure you want to stop playing?</p>
        `,
        'FailedToLoad': "An error occured while loading the game. Please try again later.",
        'Continue': "Continue",
        'Welcome to SoundSpot!': "Welcome to SoundSpot!",
        'IntroNotif_html': `
            <p>This application uses your location to provide a sound-based experience.</p>
            <p><i class="fas fa-language me-2"></i>You may switch the language at any time by clicking the flag icon in the top-right corner.</p>
            <p><strong>Enjoy!</strong></p>
        `,
        'GameIntroText_html': `
            <p>You will experience a <em>sound walk</em> through the Faculty of Engineering.
            You will hear a story as you walk around the campus, moving from one spot to another.
            <em>Audio in Portuguese 🇵🇹.</em></p>
            <p><i class="fa-solid fa-clock me-2"></i>Duration: approx. <strong>{DURATION} minutes</strong>.</p>
            <p><i class="fa-solid fa-headphones me-2"></i>Make sure you can hear audio by pressing the <strong>Test Audio</strong> button.</p>
            <p>To start this adventure, press the <strong>Start</strong> button.</p>
            <p><i class="fa-solid fa-life-ring me-2"></i>Later, if you get stuck or lost during the experience, click the <strong>About</strong> button to find the Tutorial and other Help instructions.</p>
        `,
        'Test Audio': "Test Audio",
        'Not Playing': "Not Playing",
        'click_start_text': "Press Start to begin playing!",
        'Location outdated': "Your geolocation may be outdated...",
        'Too far from next point': "You are {DISTANCE} away from the next point(s)!",
        'Proceed to a point': "Go to a point to proceed!",
        'GameOver': "Game Over!",
        'GameOver_html': `
            <h5>Thank you for playing SoundSpot!</h5>
            <p>If you enjoyed this experience, please consider sharing it with your friends and family.</p>
            <p>For more information about this project, please visit the <strong>About</strong> section.</p>
            <p>Feel free to contact us if you have any questions or feedback. Have a great day!</p>
        `,
        'Control Location': "Control Location",
        'NotReadyToStart_html': `
            <p>Please wait while the application loads. Try again in a few seconds...</p>
        `,
        'Initial Point': "Initial Point",
        'Final Point': "Final Point",
    },
    pt: {
        'CurrLanguageName': "PT",
        'Error': "Erro",
        'Attention': "Atenção",
        'Close': "Fechar",
        'Start': "Iniciar",
        'location-not-accurate': "ATENÇÃO: A sua geolocalização não é suficientemente precisa ({ACCURACY}m), provavelmente devido a um sinal GPS fraco.",
        'unable-to-get-location': "O navegador web não conseguiu obter a sua localização. Por favor permita a geolocalização e atualize a página.",
        'Incompatible Web Browser': "Navegador Web Incompatível",
        'browser-not-supported_html': "Este navegador web não é suportado. <strong>Por favor utilize uma versão recente do Chrome, Firefox ou Safari.</strong>",
        'Location accuracy: ': "Precisão da sua geolocalização: ",
        'About': "Sobre",
        'About SoundSpot': "Sobre o SoundSpot",
        'Credits': "Créditos",
        'Contact Us': "Contacte-nos",
        'credits-text_html': `
            <strong>SoundSpot</strong> (esta <em>web app</em>) é um protótipo em desenvolvimento criado por <a href=\"https://frocha.net\" target=\"_blank\">Fernando Rocha</a>
            (estudante finalista do <strong>Mestrado em Engenharia Informática e Computação</strong>
            na <a href=\"https://www.up.pt/feup/pt/\" target=\"_blank\">Faculdade de Engenharia da
            Universidade do Porto</a>) no contexto da sua dissertação de mestrado com a ajuda do
            <a href=\"https://web.fe.up.pt/~gig/site/\" target=\"_blank\">Grupo de Gráficos, Interação e Jogos (GIG)</a>.
        `,
        'Tutorial': "Tutorial",
        // 'tutorial-text_html': "traduzir",
        'Stop': "Parar",
        'Stop Playing': "Parar de Jogar",
        'Back': "Voltar",
        
        'stop_playing_confirm_html': `
            <h5>Confirmação</h5>
            <p>Está prestes a cancelar o jogo atual. Tem a certeza de que deseja parar de jogar?</p>
        `,
        'FailedToLoad': "Ocorreu um erro ao carregar o jogo. Por favor tente novamente mais tarde.",
        'Continue': "Continuar",
        'Welcome to SoundSpot!': "Bem-vindo ao SoundSpot!",
        'IntroNotif_html': `
            <p><i class="fa-solid fa-location-dot me-1"></i><i class="fa-solid fa-volume-high me-2"></i>Esta aplicação utiliza a sua localização para proporcionar uma experiência baseada em som.</p>
            <p><i class="fas fa-language me-2"></i>Pode mudar o idioma a qualquer momento clicando na bandeira no canto superior direito.</p>
            <p><strong>Divirta-se!</strong></p>
        `,
        'GameIntroText_html': `
            <p>Vai experienciar uma <em>sound walk</em> pela Faculdade de Engenharia.
            Irá ouvir uma história enquanto caminha pelo campus, passando de um ponto para outro.
            <em>Áudio em português 🇵🇹.</em></p>
            <p><i class="fa-solid fa-clock me-2"></i>Duração: aprox. <strong>{DURATION} minutos</strong>.</p>
            <p><i class="fa-solid fa-headphones me-2"></i>Certifique-se de que consegue ouvir som carregando no botão <strong>Testar Áudio</strong>.</p>
            <p>Para começar esta aventura, carregue no botão <strong>Iniciar</strong>.</p>
            <p><i class="fa-solid fa-life-ring me-2"></i>Mais tarde, se precisar de ajuda durante a experiência, clique no botão <strong>Sobre</strong> para encontrar o Tutorial.</p>
        `,
        'Test Audio': "Testar Áudio",
        'Not Playing': "Fora de Jogo",
        'click_start_text': "Carregue em Iniciar para jogar!",
        'Location outdated': "A sua geolocalização pode estar desatualizada...",
        'Too far from next point': "Está a {DISTANCE} do(s) próximo(s) ponto(s)!",
        'Proceed to a point': "Dirija-se a um ponto para prosseguir!",
        'GameOver': "Fim do Jogo!",
        'GameOver_html': `
            <h5>Obrigado por jogar SoundSpot!</h5>
            <p>Se gostou desta experiência, considere partilhá-la com os seus amigos e familiares.</p>
            <p>Para mais informações sobre este projeto, por favor visite a secção <strong>Sobre</strong>.</p>
            <p>Se tiver alguma questão ou feedback, não hesite em contactar-nos. Tenha um ótimo dia!</p>
        `,
        'Control Location': "Controlar Localização",
        'NotReadyToStart_html': `
            <p>Por favor aguarde enquanto a aplicação carrega. Tente novamente em alguns segundos...</p>
        `,
        'Initial Point': "Ponto Inicial",
        'Final Point': "Ponto Final",
    }
};

export default translations;
