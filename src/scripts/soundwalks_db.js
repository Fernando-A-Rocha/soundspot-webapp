
// THIS IS OUR TEMPORARY DATABASE

const SOUND_WALKS = [
    {
        id: 'test1',
        public: true,
        audioLang: 'pt',
        creationDate: '01/03/2025',
        previewImageFilename: 'feup.jpg',
        name: 'FEUP Demo',
        shortDescHtml: {
            pt: 'Uma viagem pela Faculdade de Engenharia da Universidade do Porto. Para fins de demonstração e teste.',
            en: 'A journey through the Faculty of Engineering of the University of Porto. For demonstration and testing purposes.',
        },
        introHtml: {
            pt: `<p>Vai experienciar uma <em>sound walk</em> pela Faculdade de Engenharia.
                Irá ouvir uma história enquanto caminha pelo campus, passando de um ponto para outro.</p>`,
            en: `<p>You will experience a <em>sound walk</em> through the Faculty of Engineering.
                You will hear a story as you walk around the campus, moving from one spot to another.</p>`,
        },
        audioExt: '.m4a',
        startAudio: {
            text: `Bem-vindo ao primeiro sound walk teste da FEUP.
                <br><strong>Dirige-te ao primeiro ponto indicado no mapa.</strong>
                <br>Bom passeio!`,
            endMessage: {
                title: 'Vamos começar!',
                content: `Dirige-te à escadaria da entrada principal da FEUP.<br>Esse local é o <strong>ponto marcado no mapa</strong>, e dará início ao teu passeio.`,
            }
        },
        endAudio: {
            text: "Obrigado por teres feito este passeio connosco. Até à próxima!",
        },
        pointVolume: 1.0,
        points: [
            {
                id: 'a1',
                coords: [41.177988, -8.597939],
                name: 'Escadaria principal',
                text: `Bem-vindo à Faculdade de Engenharia da Universidade do Porto, o coração da inovação e da engenharia no Porto!
                    <br>Estás a começar a tua jornada nas escadas da secretaria, o ponto de partida para muitos estudantes.
                    <br>Aqui, os sonhos ganham forma, os projetos começam a ser desenhados e as dúvidas encontram respostas.
                    <br>Olha à tua volta: este é o lugar onde tudo começa.
                    <br>Respira fundo e prepara-te para explorar os cantos e recantos desta faculdade que é tão mais do que um edifício — é um universo de possibilidades.
                    <br><strong>Segue em frente, o próximo ponto já te espera!</strong>`,
                next: 'a2',
            },
            {
                id: 'a2',
                coords: [41.177855, -8.597236],
                name: 'Início do corredor',
                text: `Estás agora no início do corredor do Edifício B, um dos eixos principais da FEUP.
                    <br>Este corredor já viu milhares de estudantes a caminhar, a correr para as aulas, a discutir projetos ou até a encontrar inspiração para aquela ideia que parecia impossível.
                    <br>Repara nas salas à tua volta: aqui, a teoria encontra a prática, e os desafios transformam-se em soluções.
                    <br><strong>Continua a caminhar e deixa-te levar pelo ritmo deste espaço que pulsa com energia e criatividade.</strong>`,
                next: 'a3'
            },
            {
                id: 'a3',
                coords: [41.177639, -8.595903],
                name: 'Perto dos anfiteatros',
                text: `Chegaste a um dos pontos mais emblemáticos da FEUP: os anfiteatros.
                    <br>Aqui, as grandes mentes da engenharia partilham conhecimento, e os estudantes dão os primeiros passos para se tornarem os profissionais do futuro.
                    <br>Escuta o silêncio — ou talvez o eco de uma palestra recente.
                    <br><strong>Tens agora uma escolha</strong>: segue em frente até ao fim do corredor</strong>, onde a aventura continua, ou vira à esquerda e deixa-te levar pelo jardim, um refúgio de tranquilidade no meio do caos académico.
                    <br><strong>A decisão é tua!</strong>`,
                next: ['b1', 'c1'],
                endMessage: {
                    title: 'Escolhe um caminho',
                    content: `Segue em frente até ao fim do corredor ou vira à esquerda saindo para o jardim.`,
                }
            },
            {
                id: 'b1',
                coords: [41.177976, -8.595919],
                name: 'Em frente ao dep. de Civil',
                text: `Estás agora em frente ao Departamento de Engenharia Civil, o lugar onde se constroem pontes — tanto literais como metafóricas.
                    <br>Aqui, os estudantes aprendem a moldar o mundo, a criar estruturas que desafiam a gravidade e a pensar em soluções que duram gerações.
                    <br>Repara na atmosfera: há uma sensação de solidez, de algo que está a ser construído, tijolo a tijolo.
                    <br><strong>Continua a tua caminhada e descobre o que te espera no próximo ponto.</strong>`,
                next: 'b2'
            },
            {
                id: 'b2',
                coords: [41.178337, -8.597231],
                name: 'Perto do bar de Minas',
                text: `Chegaste ao Bar de Minas, um dos locais mais icónicos da FEUP.
                    <br>Este é o ponto de encontro de estudantes, o lugar onde se partilham histórias, se discutem ideias e se fazem amizades para a vida.
                    <br>O cheiro a café mistura-se com o som das risadas e das conversas animadas.
                    <br>Pára um momento, absorve a energia deste espaço e, se quiseres, aproveita para recarregar energias.
                    <br>Afinal, a jornada de um engenheiro também é feita de pequenos momentos como este.`,
            },
            {
                id: 'c1',
                coords: [41.177522, -8.594986],
                name: 'Perto do bar da Biblioteca',
                text: `Estás agora perto do Bar da Biblioteca, um oásis para quem precisa de uma pausa entre os livros e os projetos.
                    <br>Este é o lugar onde as ideias se fermentam, onde se discute aquele problema que parece não ter solução ou onde simplesmente se descontrai depois de horas de estudo.
                    <br>Olha à tua volta: este espaço é um misto de tranquilidade e movimento, de silêncio e conversa.
                    <br><strong>Continua a tua caminhada e descobre o que te espera no próximo ponto.</strong>`,
                next: 'c2'
            },
            {
                id: 'c2',
                coords: [41.177806, -8.594358],
                name: 'Parque de estacionamento para estudantes',
                text: `Chegaste ao parque de estacionamento para estudantes, o ponto final da tua jornada por hoje.
                    <br>Este é o lugar onde muitos começam e terminam o seu dia na FEUP, onde se preparam para enfrentar os desafios que a faculdade traz e onde refletem sobre tudo o que aprenderam.
                    <br>Olha para trás e pensa em tudo o que viste e ouviste: a FEUP é mais do que um conjunto de edifícios — é um lugar onde se constroem sonhos.`,
            },
        ],
    },

    {
        id: 'playtheodds1',
        public: true,
        audioLang: 'pt',
        creationDate: '19/03/2025',
        previewImageFilename: 'parqueasprela.jpg',
        name: 'PlayTheOdds Asprela',
        shortDescHtml: {
            pt: 'Uma sound walk sobre o impacto do cancro hereditário, o silêncio e a importância da partilha em família.',
            en: 'A sound walk about the impact of hereditary cancer, silence, and the importance of sharing within a family.',
        },
        introHtml: {
            pt: `<p>Estás prestes a embarcar numa sound walk, uma experiência sonora imersiva que te guiará por uma história real enquanto caminhas. À medida que avanças, irás descobrir diferentes pontos do percurso, cada um trazendo um novo capítulo da narrativa. Sempre que chegares a um ponto marcado no mapa, poderás ouvir a próxima parte da história e participar em pequenos desafios. Deixa-te envolver pelo som, pelo espaço e pela caminhada.</p>`,
            en: `<p>You are about to embark on a sound walk, an immersive audio experience that will guide you through a real story as you walk. As you move forward, you will discover different points along the way, each bringing a new chapter of the narrative. Whenever you reach a marked point on the map, you can listen to the next part of the story and participate in small challenges. Let yourself be enveloped by sound, space, and walking.</p>`,
        },
        audioExt: '.mp3',
        startAudio: {
            text: `Olá, o meu nome é João e gostava de vos convidar para uma caminhada. Uma caminhada que costumo fazer quase todos os dias para espairecer, e que me ajudou especialmente quando as coisas lá por casa ficaram um pouco mais difíceis, há uns tempos atrás.
                    <br>Durante este passeio, irei partilhar alguns pormenores sobre o que aconteceu. Mas antes disso, deixo as indicações principais para todos os que me quiserem acompanhar. 
                    <br>O caminho que iremos percorrer começa no ponto 1, numa das entradas do Parque da Asprela. Para lá chegar, poderão guiar-se pelo mapa que veem no vosso telemóvel ou pela folha que vos foi dada. Sempre que chegarem a um dos pontos, devem selecionar o número correspondente no mapa do vosso ecrã, para poderem ouvir um som. 	
                    <br>Cada ponto tem um desafio, que deverá ser respondido na folha de papel. 
                    <br><strong>Vamos a isto? Vemo-nos no ponto 1!</strong>`,
            endMessage: {
                title: 'Vamos começar!',
                content: `Dirige-te ao primeiro ponto que fica numa das entradas Sul do Parque da Asprela, junto ao cruzamento da Rua Alfredo Allen com a Rua Júlio Amaral de Caravalho.
                    <br>Esse local é o <strong>ponto [1] marcado no mapa</strong>, e dará início ao teu passeio.`
            }
        },
        endAudio: {
            text: `Chegamos ao último ponto do nosso passeio, mas os desafios continuam. Estou feliz por agora estar mais próximo da Beatriz. A Maria também está mais disponível para falar connosco, e este jardim tornou-se um ótimo local para uma caminhada a três. Agradeço-vos muito por terem estado desse lado, e por toda a ajuda que nos deram. 
                <br>Obrigado por tudo. Vemo-nos por aí. Talvez até neste jardim...`,
        },
        pointVolume: 1.0,
        points: [
            {
                id: '1',
                coords: [41.176799, -8.603333],
                icon: 'number-1',
                name: 'Ponto 1',
                text: `Bem-vindos ao Parque da Asprela. Como já sabem, chamo-me João, tenho 39 anos, sou casado com a Beatriz, e temos uma filha com 14 anos. A Beatriz recebeu o diagnóstico da síndrome hereditária do cancro da mama e dos ovários através de um teste genético há alguns meses. Tem sido complicado.
                    <br>Já imaginava que a Beatriz podia ter esta mutação, mas estava com esperança que isso não fosse acontecer. A irmã dela também é portadora e já teve um cancro de mama. Vivemos de perto a doença e o sofrimento dela, porque esteve em nossa casa nas fases piores. Não quero imaginar que a Beatriz tenha que passar pelo mesmo. 
                    <br>Quando recebeu o resultado do teste genético no IPO do Porto, a Beatriz chorou durante dias e dias. Tentei falar com ela, mas ela pedia apenas para ficar sozinha. Mesmo depois destes dias mais intensos, recusava-se a falar sobre o tema. Mas a angústia dela era tão evidente... Desde que veio o resultado do teste, nunca mais dormi uma noite inteira. Faço de conta que está tudo bem comigo, para não a preocupar. Acho que ela talvez faça o mesmo em relação a mim. Não sei. O nosso silêncio tornou-se uma barreira entre nós.
                    <br>Precisava de uma forma de chegar à Beatriz. E, por isso, comecei a vir para este parque para desanuviar e para tentar transformar o silêncio em algo positivo. 
                    <br>Agora que estão muito perto de onde começo as minhas caminhadas, gostava de vos pedir para fecharem os olhos durante cerca de 1 minuto, e escutarem o silêncio que venho procurar neste parque. 
                    <br>Depois deste minuto, ajudem-me a encontrar uma palavra que possa simbolizar aquilo que eu sinto quando venho caminhar. 
                    <br><strong>Até já!</strong>`,
                next: '2',
                endMessage: {
                    title: 'Desafio 1',
                    content: `Individualmente, e sem partilhar a resposta com a pessoa que o acompanha, escreva apenas uma palavra que possa simbolizar o que o João sente quando vem caminhar.`,
                }
            },
            {
                id: '2',
                coords: [41.177130, -8.602180],
                icon: 'number-2',
                name: 'Ponto 2',
                text: `Pela maneira de ser da Beatriz, sei que lhe custa falar sobre o que a aflige. Prefere fazer-se de forte, mesmo que por dentro esteja a sentir-se mal. Mas houve um dia em que quis falar comigo…e eu fiquei surpreendido. Foi aqui, neste parque. Disse-me que tinha ido a umas consultas no IPO e que estava a pensar fazer uma cirurgia profilática. Ou seja, a Beatriz queria retirar as duas mamas para reduzir ao mínimo o risco de ter cancro. Mas queria saber o que é que eu achava. Fomos andando lado a lado, e pela primeira vez falámos abertamente, e contámos um ao outro as nossas dúvidas.
                    <br>Descobrimos que, afinal, o nosso silêncio era uma tentativa de cada um de nós proteger o outro. Ela não me queria preocupar, apesar de estar bastante ansiosa. 
                    <br>Por outro lado, não queria que ela percebesse os meus medos. Não quero que ela tenha cancro. Não quero que ela sofra como sofreu a irmã. Tenho medo que ela possa morrer por causa disto. 
                    <br>No fim desse dia, quando regressámos a casa, dei-me conta que o silêncio passou a ter um significado diferente. Deixou de ser uma barreira e passou a ser natural. Dou-lhe espaço para falar sempre que ela precisa. E ela sabe e sente isso. Ela prefere lidar com as coisas sozinha, mas sabe que eu estou aqui. E eu também sinto que posso contar com o apoio dela. A sensação é que já não estou sozinho. Estamos juntos nesta caminhada. 
                    <br>Neste parque onde estamos agora, esta ponte passou a ser “o nosso sítio”. Umas vezes calados, outras a falar, este é agora um lugar especial onde voltamos muitas vezes.
                    <br>E qual o sítio preferido neste parque da pessoa que o acompanha? Será que consegue descobrir?
                    <br><strong>Encontramo-nos no ponto 3!</strong>`,
                next: '3',
                endMessage: {
                    title: 'Desafio 2',
                    content: `Pensando no caminho que já fez até agora, tente adivinhar qual poderá ser o sítio ou objeto preferido da pessoa que o acompanha, neste parque.
                        Poderá ser uma árvore, um arbusto, um banco ou outro objeto que achar importante.`,
                }
            },
            {
                id: '3',
                coords: [41.177416, -8.603078],
                icon: 'number-3',
                name: 'Ponto 3',
                text: `Estou mais calmo porque eu e a Beatriz temos finalmente conseguido conversar sobre o que nos aflige. Mais do que nunca, isso tem-se relevado muito importante, principalmente porque estamos a enfrentar uma outra angústia. Temos muito receio que também a Maria, nossa filha, seja portadora desta mutação.
                    <br>Ela não sabe de nada disto, e por um lado é melhor assim. Uma nuvem destas a pairar sobre ela poderia ser devastador. Mas não vamos conseguir evitar o assunto para sempre. Ela é jovem, mas muito atenta, e já percebeu que algo se passa. Não quero de maneira nenhuma diminuir a confiança que tem em nós, e esconder algo tão importante . Ela acabará por descobrir, e é melhor sermos nós a contar. 
                    <br>Por outro lado, só aos 18 anos é que a Maria poderá fazer teste genético para saber se tem a mutação. Não sei se não deveremos esperar por essa altura para falarmos com ela. 
                    <br>O que fariam se estivessem na nossa situação? Contariam já ou aguardavam? 
                    <br>Muito agradeço a vossa ajuda.`,
                next: '4',
                endMessage: {
                    title: 'Desafio 3',
                    content: `Em conjunto, selecionem três pontos a favor e três pontos contra o João e a Beatriz adiarem a comunicação de uma possível síndrome à filha.`,
                }
            },
            {
                id: '4',
                coords: [41.177162, -8.603480],
                icon: 'number-4',
                name: 'Ponto 4 (Fim)',
                text: `Eu e a Beatriz decidimos contar à nossa filha. Passaram-se dois meses desde esse dia, e parece que ela não deu muita importância ao assunto. Não sabemos realmente o que a Maria sente ou pensa, e quando falamos sobre o tema, ela acaba por não se mostrar com muita abertura para falar.  Será que ela percebeu bem tudo isto? 
                    <br>Para a minha mulher, esta situação continua a ser muito dura. Sente-se muito culpada e com medo de ter transmitido a mutação à nossa filha, e temos falado bastante sobre tudo isto os dois. É claro que ela não tem culpa! 
                    <br>Entretanto, a Beatriz fez a cirurgia profilática da mama e foi um período complicado. Tivemos de nos adaptar a muitas mudanças e inseguranças, nomeadamente na nossa intimidade.  Falar sobre isso tem-nos ajudado.
                    <br>Durante a estadia da Beatriz no hospital, a nossa filha começou a ficar muito nervosa. Até tornou a roer as unhas outra vez. Uma coisa que me deixou desarmado foram as perguntas que a Maria começou a fazer, e para as quais eu não tenho resposta. Por exemplo, perguntou-me se a mãe ia morrer, ou se ela também ia ter a doença da tia. A Beatriz também não sabe como havemos de lhe explicar o que é o risco genético de cancro. 
                    <br>Acham que devemos ser nós a explicar? Devemos sugerir-lhe algum livro ou material de leitura para ela ler sozinha? Ou seria melhor procurar ajuda psicológica? Talvez nos possam ajudar. `,
                endMessage: {
                    title: 'Desafio 4',
                    content: `De 1 a 10, em que 1 é o mínimo e 10 o máximo, diga-nos, até que ponto, a Maria estará recetiva a cada uma destas abordagens. Sugira, também, mais uma alternativa para poder ajudar a filha do casal.
                    <br>O desafio deve ser respondido em duplas.`,
                }
            },
        ],
    }
];

export default SOUND_WALKS;
