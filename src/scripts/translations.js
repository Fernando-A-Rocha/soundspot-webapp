// Strings containing _html will be rendered as HTML,
// otherwise they will be rendered as textContent.
const translations = {
    en: {
        'CurrLanguageName': "EN",
        'Version': "Version",
        'Error': "Error",
        'Attention': "Attention",
        'Close': "Close",
        'Start': "Start",
        'Select': "Select",
        'location-not-accurate': "Your geolocation is not accurate enough (> {ACCURACY}m), likely due to poor GPS signal.",
        'unable-to-get-location': "The web browser was unable to get your location.",
        'location-permission-blocked': "Location permission blocked/denied. Please allow geolocation and reload the page.",
        'Try Again': "Try Again",
        'Incompatible Web Browser': "Incompatible Web Browser",
        'browser-not-supported_html': "This web browser is not supported. <strong>Please use a recent version of Chrome, Firefox or Safari.</strong>",
        'Location accuracy: ': "Accuracy of your geolocation: ",
        'About': "About",
        'Credits': "Credits",
        'Data Sources/APIs Used': "Data Sources/APIs Used",
        'Contact Us': "Contact Us",
        'credits-text_html': `
            <strong>SoundSpot</strong> (this <em>web app</em>) is a work-in-progress prototype developed by <a href=\"https://frocha.net\" target=\"_blank\">Fernando Rocha</a>
            (final year student of the <strong>Master in Informatics and Computing Engineering</strong>
            at the <a href=\"https://www.up.pt/feup/en/\" target=\"_blank\">Faculty of Engineering of the
            University of Porto</a>) in the context of his Master's thesis (<em>Procedural Generation of Interactive Audio Narratives for Pervasive Application</em> supervised by Professor António Coelho)
            with the help of the <a href=\"https://web.fe.up.pt/~gig/site/\" target=\"_blank\">Graphics, Interaction and Games (GIG) Group</a>.
        `,
        'Privacy & Data': "Privacy & Data",
        'privacy-text_html': `
            <p>This web application is an open-source prototype developed for research purposes. Your privacy is important, and we are committed to ensuring transparency regarding data handling.</p>
            
            <h6>What Data Do We Collect?</h6>
            <p>None. This application does not collect, store, or process any personal data. It runs entirely on your device (client-side) and does not use cookies, trackers, or analytics.</p>

            <h6>How Is Your Data Handled?</h6>
            <p>Since all functionality is executed on your device, no information is sent to external servers. Any data you input or generate remains local to your session and disappears when you close the app unless explicitly stored by you.</p>
            
            <h6>Future Changes</h6>
            <p>As this is a prototype, future versions may introduce additional features. If data collection is ever required, this policy will be updated accordingly, ensuring transparency and user control.</p>
        `,
        'Tutorial': "Tutorial",
        'Libraries Used': "Libraries Used",
        'Stop Playing': "Stop Playing",
        'stop_playing_confirm_html': `
            <h5>Confirmation</h5>
            <p>You are about to cancel the current game. Are you sure you want to stop playing?</p>
        `,
        'FailedToLoad': "An error occured while loading the game. Please try again later.",
        'Continue': "Continue",
        'Welcome to SoundSpot!': "Welcome to SoundSpot!",
        'IntroNotif_html': `
            <p><i class="fa-solid fa-location-dot me-1"></i><i class="fa-solid fa-volume-high me-2"></i>This application uses your location to provide a sound-based experience.</p>
            <p><i class="fas fa-language me-2"></i>You may switch the language by clicking the button with the flag icon.</p>
            <p><strong>Enjoy!</strong></p>
        `,
        'SelectorText_html': `<p>Choose one of the following location-based sound experiences, that are called <em>sound walks</em>.</p>`,
            // <p><i class="fa-solid fa-calendar-days me-2"></i>Published: <strong>{CREATION_DATE}</strong></p>
        'SoundWalkIntro_html': `
            <p><i class="fa-solid fa-clock me-2"></i>Duration: approx. <strong>{DURATION} minutes</strong></p>
            <hr>
            <p><i class="fa-solid fa-headphones me-2"></i>Make sure you can hear audio by pressing: <button type="button" class="btn btn-info btn-sm" onclick="playTestAudio()">Test Audio</button></p>
            <p>Let's begin this adventure?</p>
        `,
        'Audio': "Audio",
        'Not Playing': "Not Playing",
        'Back to Menu': "Back to Menu",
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
        'SessionDataDL_html': `
            <h4 class="alert-heading">Download your session data</h5>
            <p>If you wish, you can download the data of your game session for further analysis.</p>
            <p>To opt out of data collection, uncheck the checkbox on the main menu.</p>
            <p><strong>Please send us the downloaded file through the provided contact method.</strong></p>
        `,
        'NoSessionData_html': `
            <h4 class="alert-heading">No session data recorded</h5>
            <p>Nothing was recorded and collected during your session.</p>
            <p>If you wish to help us, please enable statistics collection in the main menu.</p>
        `,
        'Download': "Download",
        'Download Session Stats': "Download Session Stats",
        'ConsentStatsQuestion': "Record statistics during sessions",
        'StatsInfo_html': `
            <p>The data collected (time elapsed, distance walked, etc.) <strong>is not sent to any server</strong> and is stored only locally on your device.
            <br>At the end of each experience, you can download the data of your session for further analysis.</p>
        `,
        'Control Location': "Control Location",
        'NotReadyToStart_html': `
            <p>Please wait while the application loads. Try again in a few seconds...</p>
        `,
        'AudiosNotReady_html': `
            <p>Please wait for the audio files to finish loading. Try again in a few seconds...</p>
        `,
        'Initial Audio': "Initial Audio",
        'Final Audio': "Final Audio",
        'Source Code': "Source Code",
        'Open Source': "Open Source",
        'New Version': "New Version",
        'HasBeenUpdated_html': `
            <h5>SoundSpot has been updated since your last visit!</h5>
            <p>You are now using the newest version: <strong>{VERSION}</strong>.</p>
            <p>Thank you for participating in this research project. Your experience is really important to us. Please share your feedback and suggestions by contacting us.</p>
            <p><strong>Have a great day!</strong></p>
        `,
        'TestWarning': "Application Testing",
        'Wheelchair friendly': "Wheelchair friendly",
        'Green area': "Green area (nature)",
        'Urban area': "Urban area",
        'Guidelines': "Guidelines",
        'Guidelines_html': `
            <h6><i class="fa-solid fa-lightbulb color-orange me-2"></i>General advice</h6>
            <ul>
                <li>For a better experience, use headphones.</li>
                <li>You can pause the audio you are listening to at any time.</li>
                <li>You may view the Full Route by clicking the corresponding button on the map.</li>
            </ul>
            <h6><i class="fa-solid fa-shield-halved color-blue me-2"></i>Safety recommendations</h6>
            <ul>
                <li>Avoid running or cycling during the experience.</li>
                <li>Respect the privacy and property of others.</li>
                <li>Be aware of your surroundings and stay safe.</li>
            </ul>
            <p>If you need help, click the <strong>About</strong> button to find the Tutorial.</p>
        `,
        'Weather': "Weather",
        'WeatherInfo_html': `
            <p>Current weather data is being fetched from {WEATHER_API} for your geographic location ({CURRENT_COORDS}).</p>
        `,
        'error-loading-scripts_html': "There was an error loading the SoundSpot system. Please contact us for assistance.",
        'Loading...': "Loading...",
        'Back': "Back",
        'TutorialTitle_html': "Showing <strong>Tutorial</strong>",
        'Finish Tutorial': "Finish Tutorial",
        'Skip': "Skip",
        'Show Tutorial': "Show Tutorial",
        'Tutorial_1_html': `<h4>Hi!</h4>
            <p>Welcome to the SoundSpot tutorial!
            <br>We will guide you through the main features of the application.</p>`,
        'Tutorial_2_html': `<h4>Interface</h4>
            <div class="mapBtn mb-2"><i class="fas fa-location-crosshairs"></i></div>
            <p>This button (top-right of map) lets you go to your current location on the interactive map.</p>`,
        'Tutorial_3_html': `<h4>Interface</h4>
            <div class="mapBtn mb-2"><i class="fas fa-route"></i></div>
            <p>This button (below the "locate me" button) shows/hides the full route of the sound walk.</p>`,
        'Tutorial_4_html': `<h4>How to Play</h4>
            <p><ul>
                <li>Listen to audio instructions</li>
                <li>Click the transcript button to read what you're listening to:
                    <button class="btn btn-sm btn-secondary position-relative"><i class="fa-solid fa-book-open"></i>
                </li>
                <li>Walk to a point when asked</li>
                <li>Your location updates on the map</li>
                <li>Read any on-screen text instructions</li>
                <li>Audio corresponding to the point will play when you are close enough</li>
                <li>You can listen to the audio again by clicking the button:
                    <button class="btn btn-sm btn-primary position-relative"><i class="fa-solid fa-rotate-left"></i>
                </li>
                <li>Complete the sound walk by visiting all points following the instructions</li>
            </ul></p>`,
        'Tutorial_5_html': `<p>That's it! Access the <strong>About</strong> section if you need help. Have fun!</p>`,
        'Reload Geolocation': "Reload Geolocation",
        'Audio loading...': "Áudio loading...",
        'Preferences': "Preferences",
        'DontShowAgainTut': "Don't show the Tutorial again",
        'PrefsIntro_html': `
            <p>In this section, you can set your preferences for the application.</p>
            <p>All settings are <strong>saved locally on your web browser</strong>, so they will be available the next time you visit this site.</p>
        `,
    },
    pt: {
        'CurrLanguageName': "PT",
        'Version': "Versão",
        'Error': "Erro",
        'Attention': "Atenção",
        'Close': "Fechar",
        'Start': "Iniciar",
        'Select': "Selecionar",
        'location-not-accurate': "A sua geolocalização não é suficientemente precisa (> {ACCURACY}m), provavelmente devido a um sinal GPS fraco.",
        'unable-to-get-location': "O navegador web não conseguiu obter a sua localização.",
        'location-permission-blocked': "Permissão de localização bloqueada/negada. Por favor permita a geolocalização e recarregue a página.",
        'Try Again': "Tentar Novamente",
        'Incompatible Web Browser': "Navegador Web Incompatível",
        'browser-not-supported_html': "Este navegador web não é suportado. <strong>Por favor utilize uma versão recente do Chrome, Firefox ou Safari.</strong>",
        'Location accuracy: ': "Precisão da sua geolocalização: ",
        'About': "Sobre",
        'Credits': "Créditos",
        'Data Sources/APIs Used': "Fontes de Dados/APIs Usadas",
        'Contact Us': "Contacte-nos",
        'credits-text_html': `
            <strong>SoundSpot</strong> (esta <em>web app</em>) é um protótipo em desenvolvimento criado por <a href=\"https://frocha.net\" target=\"_blank\">Fernando Rocha</a>
            (estudante finalista do <strong>Mestrado em Engenharia Informática e Computação</strong>
            na <a href=\"https://www.up.pt/feup/pt/\" target=\"_blank\">Faculdade de Engenharia da
            Universidade do Porto</a>) no contexto da sua dissertação de mestrado (<em>Procedural Generation of Interactive Audio Narratives for Pervasive Application</em> supervisionado pelo Prof. António Coelho)
            com a ajuda do <a href=\"https://web.fe.up.pt/~gig/site/\" target=\"_blank\">Grupo de Gráficos, Interação e Jogos (GIG)</a>.
        `,
        'Privacy & Data': "Privacidade & Dados",
        'privacy-text_html': `
            <p>Esta aplicação web é um protótipo de código aberto desenvolvido para fins de investigação. A privacidade dos utilizadores é uma prioridade, e comprometemo-nos a garantir total transparência no tratamento de dados.</p>

            <h6>Que Dados São Recolhidos?</h6>
            <p>Nenhum. Esta aplicação não recolhe, armazena ou processa quaisquer dados pessoais. Funciona inteiramente no dispositivo do utilizador (client-side) e não utiliza cookies, rastreadores ou ferramentas de análise.</p>

            <h6>Como São Tratados os Dados?</h6>
            <p>Como toda a funcionalidade é executada no dispositivo do utilizador, nenhuma informação é enviada para servidores externos. Qualquer dado introduzido ou gerado permanece local à sessão e desaparece quando a aplicação é encerrada, a menos que seja explicitamente guardado pelo utilizador.</p>

            <h6>Alterações Futuras</h6>
            <p>Uma vez que esta aplicação é um protótipo, futuras versões poderão introduzir funcionalidades adicionais. Caso a recolha de dados venha a ser necessária, esta política será atualizada em conformidade, garantindo transparência e controlo por parte do utilizador.</p>
        `,
        'Tutorial': "Tutorial",
        'Libraries Used': "Bibiliotecas Usadas",
        'Stop Playing': "Parar de Jogar",
        
        'stop_playing_confirm_html': `
            <h5>Confirmação</h5>
            <p>Está prestes a cancelar o jogo atual. Tem a certeza de que deseja parar de jogar?</p>
        `,
        'FailedToLoad': "Ocorreu um erro ao carregar o jogo. Por favor tente novamente mais tarde.",
        'Continue': "Continuar",
        'Welcome to SoundSpot!': "Bem-vindo ao SoundSpot!",
        'IntroNotif_html': `
            <p><i class="fa-solid fa-location-dot me-1"></i><i class="fa-solid fa-volume-high me-2"></i>Esta aplicação utiliza a sua localização para proporcionar uma experiência baseada em som.</p>
            <p><i class="fas fa-language me-2"></i>Pode mudar o idioma clicando no botão que tem uma bandeira.</p>
            <p><strong>Divirta-se!</strong></p>
        `,
        'SelectorText_html': `<p>Escolha uma das seguintes experiências sonoras baseadas em localização, chamadas <em>sound walks</em>.</p>`,
            // <p><i class="fa-solid fa-calendar-days me-2"></i>Publicado: <strong>{CREATION_DATE}</strong></p>
        'SoundWalkIntro_html': `
            <p><i class="fa-solid fa-clock me-2"></i>Duração: aprox. <strong>{DURATION} minutos</strong></p>
            <hr>
            <p><i class="fa-solid fa-headphones me-2"></i>Certifique-se de que consegue ouvir som carregando em: <button type="button" class="btn btn-info btn-sm" onclick="playTestAudio()">Testar Áudio</button></p>
            <p>Vamos começar esta aventura?</p>
        `,
        'Audio': "Áudio",
        'Not Playing': "Fora de Jogo",
        'Back to Menu': "Voltar ao Menu",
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
        'SessionDataDL_html': `
            <h4 class="alert-heading">Descarregue os dados da sua sessão</h4>
            <p>Se desejar, pode descarregar os dados da sua sessão de jogo para análise posterior.</p>
            <p>Para desativar a recolha de dados, use o menu principal.</p>
            <p><strong>Pedimos que nos envie o ficheiro descarregado pelo método de contacto previamente indicado.</strong></p>
        `,
        'NoSessionData_html': `
            <h4 class="alert-heading">Dados da sua sessão não gravados</h4>
            <p>Nenhum dado foi gravado ou recolhido durante a sua sessão.</p>
            <p>Se desejar ajudar-nos, por favor ative a recolha de estatísticas no menu principal.</p>
        `,
        'Download': "Descarregar",
        'Download Session Stats': "Descarregar Estatísticas da Sessão",
        'ConsentStatsQuestion': "Gravar estatísticas durante as sessões",
        'StatsInfo_html': `
            <p>Os dados recolhidos (tempo decorrido, distância caminhada, etc.) <strong>não são enviados para nenhum servidor</strong>
            e são armazenados apenas localmente no seu dispositivo.
            <br>No final de cada experiência, pode descarregar os dados da sua sessão para análise posterior.</p>
        `,
        'Control Location': "Controlar Localização",
        'NotReadyToStart_html': `
            <p>Por favor aguarde enquanto a aplicação carrega. Tente novamente em alguns segundos...</p>
        `,
        'AudiosNotReady_html': `
            <p>Por favor aguarde que os ficheiros de áudio terminem de carregar. Tente novamente em alguns segundos...</
        `,
        'Initial Audio': "Áudio Inicial",
        'Final Audio': "Áudio Final",
        'Source Code': "Código Fonte",
        'Open Source': "Código Aberto",
        'New Version': "Nova Versão",
        'HasBeenUpdated_html': `
            <h5>O SoundSpot recebeu uma nova atualização desde a sua última visita!</h5>
            <p>Agora está a usar a versão mais recente: <strong>{VERSION}</strong>.</p>
            <p>Obrigado por participar neste projeto de investigação. A sua experiência é muito importante para nós. Por favor partilhe o seu feedback e sugestões contactando-nos.</p>
            <p><strong>Tenha um ótimo dia!</strong></p>
        `,
        'TestWarning': "Teste da Aplicação",
        'Wheelchair friendly': "Acessível a Cadeiras de Rodas",
        'Green area': "Área Verde (Natureza)",
        'Urban area': "Área Urbana",
        'Guidelines': "Recomendações",
        'Guidelines_html': `
            <h6><i class="fa-solid fa-lightbulb color-orange me-2"></i>Conselhos gerais</h6>
            <ul>
                <li>Para uma melhor experiência, utilize auscultadores.</li>
                <li>Pode pausar o áudio que está a ouvir a qualquer momento.</li>
                <li>Pode visualizar o mapa completo do percurso clicando no botão correspondente.</li>
            </ul>
            <h6><i class="fa-solid fa-shield-halved color-blue me-2"></i>Recomendações de segurança</h6>
            <ul>
                <li>Evite correr ou andar de bicicleta durante a experiência.</li>
                <li>Respeite a privacidade e propriedade dos outros.</li>
                <li>Esteja atento ao seu redor e mantenha-se seguro.</li>
            </ul>
            <p>Se precisar de ajuda, clique no botão <strong>Sobre</strong> para encontrar o Tutorial.</p>
        `,
        'Weather': "Meteorologia",
        'WeatherInfo_html': `
            <p>Os dados meteorológicos atuais estão a ser obtidos de {WEATHER_API} sobre a sua localização geográfica ({CURRENT_COORDS}).</p>
        `,
        'error-loading-scripts_html': "Ocorreu um erro ao carregar o sistema SoundSpot. Por favor contacte-nos para assistência.",
        'Loading...': "A Carregar...",
        'Back': "Voltar",
        'TutorialTitle_html': "<strong>Tutorial</strong> Ativo",
        'Finish Tutorial': "Finalizar Tutorial",
        'Skip': "Saltar",
        'Show Tutorial': "Mostrar Tutorial",
        'Tutorial_1_html': `<h4>Olá</h4>
        <p>Bem-vindo ao tutorial do <strong>SoundSpot</strong>!
            <br>Iremos explicar-lhe principais funcionalidades da aplicação.</p>`,
        'Tutorial_2_html': `<h4>Interface</h4>
        <div class="mapBtn mb-2"><i class="fas fa-location-crosshairs"></i></div>
            <p>Este botão (canto superior direito do mapa) permite-lhe ir à sua localização atual no mapa interativo.</p>`,
        'Tutorial_3_html': `<h4>Interface</h4>
        <div class="mapBtn mb-2"><i class="fas fa-route"></i></div>
            <p>Este botão (abaixo do botão "localizar-me") mostra/esconde o percurso completo do sound walk.</p>`,
        'Tutorial_4_html': `<h4>Como Jogar</h4>
            <p><ul>
                <li>Ouça as instruções em áudio</li>
                <li>Clique no botão de transcrição para ler o que está a ouvir:
                    <button class="btn btn-sm btn-secondary position-relative"><i class="fa-solid fa-book-open"></i>
                </li>
                <li>Desloque-se até um ponto quando lhe for solicitado</li>
                <li>A sua localização será atualizada no mapa</li>
                <li>Leia as instruções apresentadas no ecrã</li>
                <li>O áudio correspondente ao ponto será reproduzido quando estiver suficientemente perto</li>
                <li>Pode voltar a ouvir o áudio clicando no botão:
                    <button class="btn btn-sm btn-primary position-relative"><i class="fa-solid fa-rotate-left"></i>
                </li>
                <li>Complete o percurso sonoro visitando todos os pontos e seguindo as instruções</li>
            </ul></p>`,
        'Tutorial_5_html': `<p>Está pronto! Aceda à secção <strong>Sobre</strong> se precisar de ajuda. Divirta-se!</p>`,
        'Reload Geolocation': "Recarregar Geolocalização",
        'Audio loading...': "Áudio a carregar...",
        'Preferences': "Preferências",
        'DontShowAgainTut': "Não mostrar o Tutorial novamente",
        'PrefsIntro_html': `
            <p>Nesta secção, pode alterar as suas preferências para a aplicação.</p>
            <p>Todas as definições são <strong>guardadas localmente no seu navegador web</strong> e estarão disponíveis na sua próxima visita a este site.</p>
        `,
    },
};

export default translations;
