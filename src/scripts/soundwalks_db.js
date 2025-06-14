
// THIS IS OUR TEMPORARY DATABASE

const SOUND_WALKS_DB = [
    {
        id: 'test1',
        name: 'FEUP Demo',
        type: 'fixed',

        public: true,
        location: 'Paranhos, Porto',
        creationDate: '01/03/2025',
        attributes: {
            wheelchairFriendly: true,
            urbanArea: true,
        },
        durationMin: 15,
        audios: {
            pt: {
                fileExt: '.mp3',
                volume: 1.0,
            },
            en: {
                fileExt: '.mp3',
                volume: 1.0,
            }
        },
        previewImageFilename: 'feup.jpg',
        shortDescHtml: {
            pt: 'Uma viagem pela Faculdade de Engenharia da Universidade do Porto. Para fins de demonstração e teste.',
            en: 'A journey through the Faculty of Engineering of the University of Porto. For demonstration and testing purposes.',
        },
        introHtml: {
            pt: `<p>Vai experienciar uma <em>sound walk</em> pela Faculdade de Engenharia.
                É uma visita guiada à FEUP e ao seu campus pelos seus pontos mais icónicos.`,
            en: `<p>You will experience a <em>sound walk</em> through the Faculty of Engineering.
                It is a guided tour of FEUP and its campus, highlighting its most iconic spots.`,
        },
        startAudio: {
            content: {
                pt: {
                    transcript: `Bem-vindo à FEUP!
                    <br>Vais embarcar num percurso pelo campus, explorando os seus cantos mais icónicos.
                    <br>No final, regressarás ao ponto de partida.
                    <br>Fica atento: a certa altura, <strong>terás de fazer uma escolha</strong> entre dois caminhos diferentes.
                    <br>Pronto para começar? Vamos lá!`,
                },
                en: {
                    transcript: `Welcome to FEUP!
                    <br>You're about to embark on a journey around the campus, discovering its most iconic spots.
                    <br>You'll loop back to the starting point, but keep an eye out—later, you'll face <strong>a choice between two paths</strong>.
                    <br>Ready? Let's go!`,
                }
            },
            endMessage: {
                pt: {
                    title: 'Vamos começar!',
                    body: `Dirige-te à biblioteca da FEUP.
                        <br>Esse local é o <strong>ponto marcado no mapa</strong>, e dará início ao teu passeio.`,
                },
                en: {
                    title: 'Let\'s begin!',
                    body: `Head to the Library of FEUP.
                        <br>That location is the <strong>point marked on the map</strong>, and will start your journey.`,
                }
            }
        },
        endAudio: {
            content: {
                pt: {
                    transcript: `Obrigado por teres feito este passeio connosco.
                    <br>Esperamos que tenhas descoberto a FEUP com novos olhos.
                    <br>Até à próxima!`,
                },
                en: {
                    transcript: `Thank you for having experienced this sound walk.
                    <br>We hope you've seen FEUP with fresh eyes.
                    <br>See you next time!`,
                }
            },
        },
        points: [
            {
                id: '1',
                icon: 'number-1',
                coords: [41.1778, -8.5947],
                content: {
                    pt: {
                        name: 'Em frente à Biblioteca',
                        transcript: `Este é o coração do conhecimento na FEUP: a Biblioteca.
                        <br>Aqui, ideias ganham vida e projetos tornam-se realidade.
                        <br>O Bar da Biblioteca é o sítio perfeito para recarregar energias entre estudos.
                        <br>Agora, dirige-te à cantina, subindo a ponte que atravessa a estrada principal.`,
                    },
                    en: {
                        name: 'Near the Library',
                        transcript: `This is the heart of knowledge at FEUP: the Library.
                        <br>Here, ideas come to life and projects take shape.
                        <br>The Library Bar is the perfect spot to recharge between study sessions.
                        <br>Now, head toward the canteen by climbing the bridge over the main street.`,
                    }
                },
                next: '2',
                endMessage: {
                    pt: {
                        title: 'Atravessa a ponte para a Cantina',
                        body: `Agora que já sabes onde estás, dirige-te à cantina da FEUP, atravessando a ponte que passa por cima da estrada principal.`,
                    },
                    en: {
                        title: 'Cross the bridge to the Canteen',
                        body: `Now that you know where you are, head to the FEUP canteen, crossing the bridge over the main road.`,
                    }
                }
            },
            {
                id: '2',
                icon: 'number-2',
                radius: 50,
                coords: [41.1766, -8.5949],
                content: {
                    pt: {
                        name: 'Jardim da Cantina',
                        transcript: `Estás agora perto da cantina da FEUP.
                        <br>Aqui, alunos partilham refeições, conversas e, às vezes, soluções para problemas impossíveis.
                        <br>Respira fundo e aproveita o momento.
                        <br>O próximo destino é a Associação de Estudantes, símbolo do espírito coletivo da FEUP.
                        <br>Segue pelo jardim até ao passeio daquela rua secundária.`,
                    },
                    en: {
                        name: 'Canteen Garden',
                        transcript: `You are now near FEUP's canteen.
                        <br>Here, students share meals, conversations, and sometimes solutions to impossible problems.
                        <br>Take a deep breath and enjoy the moment.
                        <br>The next stop is the Students' Association, a symbol of FEUP's collective spirit.
                        <br>Go through the garden to that secondary street.`,
                    }
                },
                next: '3',
                endMessage: {
                    pt: {
                        title: 'Entra no jardim à tua direita',
                        body: `Percorre os caminhos do jardim em direção à parte de trás da cantina, onde poderás ver a Associação de Estudantes da FEUP.`,
                    },
                    en: {
                        title: 'Enter the garden to your right',
                        body: `Walk through the garden paths towards the back of the canteen, where you can see the Students' Association of FEUP.`,
                    }
                }
            },
            {
                id: '3',
                radius: 40,
                icon: 'number-3',
                coords: [41.176413, -8.596727],
                content: {
                    pt: {
                        name: 'AE FEUP',
                        transcript: `Esta é a casa da energia estudantil!
                        <br>A Associação de Estudantes da FEUP organiza festivais, debates e projetos que moldam a vida na FEUP.
                        <br>É onde as vozes dos alunos ecoam.
                        <br>Agora, rumo à entrada principal do campus.
                        <br>Caminha em direção à FEUP atravessando a rua.`,
                    },
                    en: {
                        name: 'AE FEUP',
                        transcript: `This is the home of student energy!
                        <br>The Students' Association hosts festivals, debates, and projects that shape life at FEUP.
                        <br>It's where student voices ring loud.
                        <br>Now, head to the main entrance of the faculty.
                        <br>Walk across the street towards FEUP.`,
                    }
                },
                next: '4',
                endMessage: {
                    pt: {
                        title: 'Vai até à estrada principal e atravessa-a',
                        body: `Segue em direção à estrada principal, atravessa na passadeira e caminha pelo passeio até estares perto da entrada principal.`,
                    },
                    en: {
                        title: 'Go to the main road and cross it',
                        body: `Walk towards the main road, cross at the crosswalk, and walk along the sidewalk until you are near the main entrance.`,
                    }
                }
            },
            {
                id: '4',
                icon: 'number-4',
                coords: [41.1775, -8.5975],
                content: {
                    pt: {
                        name: 'Entrada principal',
                        transcript: `A entrada principal marca o início de muitas histórias na FEUP.
                        Aqui, tens uma escolha: seguir para o animado Bar de Minas
                        <br>ou explorar o tranquilo jardim em direção aos anfiteatros.
                        <br>Escolhe o teu caminho!`,
                    },
                    en: {
                        name: 'Main entrance',
                        transcript: `The main entrance is where countless FEUP stories begin.
                        <br>Now, you face a choice: head to the lively Bar de Minas
                        <br>or explore the serene garden toward the amphitheaters.
                        <br>Pick your path!`,
                    }
                },
                next: ['a1', 'b1'],
                endMessage: {
                    pt: {
                        title: 'Escolhe: passar pelo Bar ou pelo Jardim',
                        body: `Tens agora a opção de continuar sempre em frente passando pelo lado direito
                        do Bar de Minas <strong>ou</strong> seguir em frente e virar à direita subindo as escadas/rampa para o jardim da FEUP.`,
                    },
                    en: {
                        title: 'Choose: pass by the Bar or the Garden',
                        body: `You now have the option to continue straight ahead, passing by the right side of Bar de Minas <strong>or</strong> continue straight and turn right up the stairs/ramp to the FEUP garden.`,
                    }
                }
            },

            // Branch A
            {
                id: 'a1',
                coords: [41.178418, -8.597212],
                content: {
                    pt: {
                        name: 'Bar de Minas',
                        transcript: `O Bar de Minas é lendário!
                        <br>Aqui, o café é forte, as conversas são longas e os jogos de mesa testam amizades.
                        <br>É o lugar onde as pausas se transformam em memórias.
                        <br>Agora, segue para as traseiras do Departamento de Informática, o fim desta aventura!`,
                    },
                    en: {
                        name: 'Bar de Minas',
                        transcript: `Bar de Minas is legendary!
                        <br>Here, coffee is strong, conversations run long, and board games test friendships.
                        <br>It's where breaks turn into memories.
                        <br>Now, head to the back of the Informatics Department, your final stop on this path.`,
                    }
                },
                next: 'a2',
                endMessage: {
                    pt: {
                        title: 'Continua em frente',
                        body: `Segue até à rua que passa atrás dos departamentos e vira à direita,
                        continuando até às traseiras do Dep. de Informática, onde começaste.`,
                    },
                    en: {
                        title: 'Continue straight',
                        body: `Walk to the street that runs behind the departments and turn right,
                        continuing until you reach the back of the Informatics Department, where you started.`,
                    }
                }
            },
            {
                id: 'a2',
                coords: [41.178440, -8.594967],
                content: {
                    pt: {
                        name: 'Traseiras do DEI',
                        transcript: `Chegaste ao departamento onde a magia da tecnologia acontece.
                        <br>Engenharia Informática e Eletrotécnica são os motores do futuro.
                        <br>Esta é a meta do teu caminho!`,
                    },
                    en: {
                        name: 'Behind DEI',
                        transcript: `You've reached the department where tech magic happens.
                        <br>Computer and Electrical Engineering power the future.
                        <br>This is your path's end!`,
                    }
                },
                // end of branch.
            },


            // Branch B
            {
                id: 'b1',
                coords: [41.1779, -8.5966],
                content: {
                    pt: {
                        name: 'Jardim Principal',
                        transcript: `Este jardim é um refúgio verde no meio do betão.
                        <br>Aqui, a natureza inspira criatividade e as sombras das árvores acolhem momentos de paz.
                        <br>Continua até à entrada do Departamento de Informática, o teu destino final!`,
                    },
                    en: {
                        name: 'Main Garden',
                        transcript: `This garden is a green refuge amid concrete.
                        <br>Here, nature sparks creativity, and tree shadows offer peace.
                        <br>Walk on to the Informatics Department's entrance, your final stop!`,
                    }
                },
                next: 'b2',
                endMessage: {
                    pt: {
                        title: 'Continua em frente',
                        body: `Segue pelo jardim até à entrada principal do Departamento de Informática,
                        onde terminará o teu percurso.`,
                    },
                    en: {
                        title: 'Continue straight',
                        body: `Walk through the garden until you reach the main entrance of the Informatics Department,
                        where your journey will end.`,
                    }
                }
            },
            {
                id: 'b2',
                coords: [41.1780, -8.5951],
                content: {
                    pt: {
                        name: 'Entrada do DEI',
                        transcript: `Eis a porta para o futuro!
                        <br>O Departamento de Informática é onde linhas de código se transformam em revolução.
                        <br>Parabéns, completaste o percurso!`,
                    },
                    en: {
                        name: 'DEI Entrance',
                        transcript: `Behold the door to the future!
                        <br>The Informatics Department is where code lines become revolution.
                        <br>Congrats, you’ve completed the trail!`,
                    }
                },
                // end of branch.
            },
        ],
    },

    {
        id: 'playtheodds1',
        name: 'PlayTheOdds',
        type: 'dynamic',

        public: true,
        attributes: {
            wheelchairFriendly: true,
            greenArea: true,
        },
        creationDate: '19/03/2025',
        durationMin: 12,
        audios: {
            pt: {
                fileExt: '.mp3',
                volume: 1.0,
            },
        },
        previewImageFilename: 'parqueasprela.jpg',
        // TODO dizer q deve ser feito com 2 pessoas
        shortDescHtml: {
            pt: 'Uma sound walk sobre o impacto do cancro hereditário, o silêncio e a importância da partilha em família.',
            en: 'A sound walk about the impact of hereditary cancer, silence, and the importance of sharing within a family.',
        },
        introHtml: {
            pt: `<p>Estás prestes a embarcar numa sound walk, uma experiência sonora imersiva que te guiará por uma história real enquanto caminhas. À medida que avanças, irás descobrir diferentes pontos do percurso, cada um trazendo um novo capítulo da narrativa. Sempre que chegares a um ponto marcado no mapa, poderás ouvir a próxima parte da história e participar em pequenos desafios. Deixa-te envolver pelo som, pelo espaço e pela caminhada.</p>`,
            en: `<p>You are about to embark on a sound walk, an immersive audio experience that will guide you through a real story as you walk. As you move forward, you will discover different points along the way, each bringing a new chapter of the narrative. Whenever you reach a marked point on the map, you can listen to the next part of the story and participate in small challenges. Let yourself be enveloped by sound, space, and walking.</p>`,
        },
        startAudio: {
            content: {
                pt: {
                    transcript: `Olá, o meu nome é João e gostava de vos convidar para uma caminhada. Uma caminhada que costumo fazer quase todos os dias para espairecer, e que me ajudou especialmente quando as coisas lá por casa ficaram um pouco mais difíceis, há uns tempos atrás.
                        <br>Durante este passeio, irei partilhar alguns pormenores sobre o que aconteceu. Mas antes disso, deixo as indicações principais para todos os que me quiserem acompanhar. 
                        <br>O caminho que iremos percorrer começa no ponto 1, numa das entradas do Parque da Asprela. Para lá chegar, poderão guiar-se pelo mapa que veem no vosso telemóvel ou pela folha que vos foi dada. Sempre que chegarem a um dos pontos, devem selecionar o número correspondente no mapa do vosso ecrã, para poderem ouvir um som. 	
                        <br>Cada ponto tem um desafio, que deverá ser respondido na folha de papel. 
                        <br><strong>Vamos a isto? Vemo-nos no ponto 1!</strong>`,
                },
            },
            endMessage: {
                pt: {
                    title: 'Vamos começar!',
                    body: `Dirige-te ao primeiro ponto que fica numa das entradas Sul do Parque da Asprela, junto ao cruzamento da Rua Alfredo Allen com a Rua Júlio Amaral de Caravalho.
                        <br>Esse local é o <strong>ponto [1] marcado no mapa</strong>, e dará início ao teu passeio.`
                },
            }
        },
        endAudio: {
            content: {
                pt: {
                    transcript: `Chegamos ao último ponto do nosso passeio, mas os desafios continuam. Estou feliz por agora estar mais próximo da Beatriz. A Maria também está mais disponível para falar connosco, e este jardim tornou-se um ótimo local para uma caminhada a três. Agradeço-vos muito por terem estado desse lado, e por toda a ajuda que nos deram. 
                        <br>Obrigado por tudo. Vemo-nos por aí. Talvez até neste jardim...`,
                },
            }
        },
        points: [
            {
                id: '1',
                coords: [41.176799, -8.603333],
                icon: 'number-1',
                content: {
                    pt: {
                        name: 'Ponto 1',
                        transcript: `Bem-vindos ao Parque da Asprela. Como já sabem, chamo-me João, tenho 39 anos, sou casado com a Beatriz, e temos uma filha com 14 anos. A Beatriz recebeu o diagnóstico da síndrome hereditária do cancro da mama e dos ovários através de um teste genético há alguns meses. Tem sido complicado.
                            <br>Já imaginava que a Beatriz podia ter esta mutação, mas estava com esperança que isso não fosse acontecer. A irmã dela também é portadora e já teve um cancro de mama. Vivemos de perto a doença e o sofrimento dela, porque esteve em nossa casa nas fases piores. Não quero imaginar que a Beatriz tenha que passar pelo mesmo. 
                            <br>Quando recebeu o resultado do teste genético no IPO do Porto, a Beatriz chorou durante dias e dias. Tentei falar com ela, mas ela pedia apenas para ficar sozinha. Mesmo depois destes dias mais intensos, recusava-se a falar sobre o tema. Mas a angústia dela era tão evidente... Desde que veio o resultado do teste, nunca mais dormi uma noite inteira. Faço de conta que está tudo bem comigo, para não a preocupar. Acho que ela talvez faça o mesmo em relação a mim. Não sei. O nosso silêncio tornou-se uma barreira entre nós.
                            <br>Precisava de uma forma de chegar à Beatriz. E, por isso, comecei a vir para este parque para desanuviar e para tentar transformar o silêncio em algo positivo. 
                            <br>Agora que estão muito perto de onde começo as minhas caminhadas, gostava de vos pedir para fecharem os olhos durante cerca de 1 minuto, e escutarem o silêncio que venho procurar neste parque. 
                            <br>Depois deste minuto, ajudem-me a encontrar uma palavra que possa simbolizar aquilo que eu sinto quando venho caminhar. 
                            <br><strong>Até já!</strong>`
                    },
                },
                next: '2',
                endMessage: {
                    pt: {
                        title: 'Desafio 1',
                        body: `Individualmente, e sem partilhar a resposta com a pessoa que o acompanha, escreva apenas uma palavra que possa simbolizar o que o João sente quando vem caminhar.`,
                    },
                },
            },
            {
                id: '2',
                coords: [41.177130, -8.602180],
                icon: 'number-2',
                content: {
                    pt: {
                        name: 'Ponto 2',
                        transcript: `Pela maneira de ser da Beatriz, sei que lhe custa falar sobre o que a aflige. Prefere fazer-se de forte, mesmo que por dentro esteja a sentir-se mal. Mas houve um dia em que quis falar comigo…e eu fiquei surpreendido. Foi aqui, neste parque. Disse-me que tinha ido a umas consultas no IPO e que estava a pensar fazer uma cirurgia profilática. Ou seja, a Beatriz queria retirar as duas mamas para reduzir ao mínimo o risco de ter cancro. Mas queria saber o que é que eu achava. Fomos andando lado a lado, e pela primeira vez falámos abertamente, e contámos um ao outro as nossas dúvidas.
                            <br>Descobrimos que, afinal, o nosso silêncio era uma tentativa de cada um de nós proteger o outro. Ela não me queria preocupar, apesar de estar bastante ansiosa. 
                            <br>Por outro lado, não queria que ela percebesse os meus medos. Não quero que ela tenha cancro. Não quero que ela sofra como sofreu a irmã. Tenho medo que ela possa morrer por causa disto. 
                            <br>No fim desse dia, quando regressámos a casa, dei-me conta que o silêncio passou a ter um significado diferente. Deixou de ser uma barreira e passou a ser natural. Dou-lhe espaço para falar sempre que ela precisa. E ela sabe e sente isso. Ela prefere lidar com as coisas sozinha, mas sabe que eu estou aqui. E eu também sinto que posso contar com o apoio dela. A sensação é que já não estou sozinho. Estamos juntos nesta caminhada. 
                            <br>Neste parque onde estamos agora, esta ponte passou a ser “o nosso sítio”. Umas vezes calados, outras a falar, este é agora um lugar especial onde voltamos muitas vezes.
                            <br>E qual o sítio preferido neste parque da pessoa que o acompanha? Será que consegue descobrir?
                            <br><strong>Encontramo-nos no ponto 3!</strong>`
                    },
                },
                next: '3',
                endMessage: {
                    pt: {
                        title: 'Desafio 2',
                        body: `Pensando no caminho que já fez até agora, tente adivinhar qual poderá ser o sítio ou objeto preferido da pessoa que o acompanha, neste parque.
                        Poderá ser uma árvore, um arbusto, um banco ou outro objeto que achar importante.`,
                    },
                },
            },
            {
                id: '3',
                coords: [41.177416, -8.603078],
                icon: 'number-3',
                content: {
                    pt: {
                        name: 'Ponto 3',
                        transcript: `Estou mais calmo porque eu e a Beatriz temos finalmente conseguido conversar sobre o que nos aflige. Mais do que nunca, isso tem-se relevado muito importante, principalmente porque estamos a enfrentar uma outra angústia. Temos muito receio que também a Maria, nossa filha, seja portadora desta mutação.
                            <br>Ela não sabe de nada disto, e por um lado é melhor assim. Uma nuvem destas a pairar sobre ela poderia ser devastador. Mas não vamos conseguir evitar o assunto para sempre. Ela é jovem, mas muito atenta, e já percebeu que algo se passa. Não quero de maneira nenhuma diminuir a confiança que tem em nós, e esconder algo tão importante . Ela acabará por descobrir, e é melhor sermos nós a contar. 
                            <br>Por outro lado, só aos 18 anos é que a Maria poderá fazer teste genético para saber se tem a mutação. Não sei se não deveremos esperar por essa altura para falarmos com ela. 
                            <br>O que fariam se estivessem na nossa situação? Contariam já ou aguardavam? 
                            <br>Muito agradeço a vossa ajuda.`
                    },
                },
                next: '4',
                endMessage: {
                    pt: {
                        title: 'Desafio 3',
                        body: `Em conjunto, selecionem três pontos a favor e três pontos contra o João e a Beatriz adiarem a comunicação de uma possível síndrome à filha.`,
                    },
                },
            },
            {
                id: '4',
                coords: [41.177162, -8.603480],
                icon: 'number-4',
                content: {
                    pt: {
                        name: 'Ponto 4',
                        transcript: `Eu e a Beatriz decidimos contar à nossa filha. Passaram-se dois meses desde esse dia, e parece que ela não deu muita importância ao assunto. Não sabemos realmente o que a Maria sente ou pensa, e quando falamos sobre o tema, ela acaba por não se mostrar com muita abertura para falar.  Será que ela percebeu bem tudo isto? 
                            <br>Para a minha mulher, esta situação continua a ser muito dura. Sente-se muito culpada e com medo de ter transmitido a mutação à nossa filha, e temos falado bastante sobre tudo isto os dois. É claro que ela não tem culpa! 
                            <br>Entretanto, a Beatriz fez a cirurgia profilática da mama e foi um período complicado. Tivemos de nos adaptar a muitas mudanças e inseguranças, nomeadamente na nossa intimidade.  Falar sobre isso tem-nos ajudado.
                            <br>Durante a estadia da Beatriz no hospital, a nossa filha começou a ficar muito nervosa. Até tornou a roer as unhas outra vez. Uma coisa que me deixou desarmado foram as perguntas que a Maria começou a fazer, e para as quais eu não tenho resposta. Por exemplo, perguntou-me se a mãe ia morrer, ou se ela também ia ter a doença da tia. A Beatriz também não sabe como havemos de lhe explicar o que é o risco genético de cancro. 
                            <br>Acham que devemos ser nós a explicar? Devemos sugerir-lhe algum livro ou material de leitura para ela ler sozinha? Ou seria melhor procurar ajuda psicológica? Talvez nos possam ajudar.`
                    },
                },
                endMessage: {
                    pt: {
                        title: 'Desafio 4',
                        body: `De 1 a 10, em que 1 é o mínimo e 10 o máximo, diga-nos, até que ponto, a Maria estará recetiva a cada uma destas abordagens. Sugira, também, mais uma alternativa para poder ajudar a filha do casal.
                    <br>O desafio deve ser respondido em duplas.`,
                    },
                },
            },
        ],
    },


    {
        id: 'dyn1',
        name: 'Dynamic Demo',
        type: 'dynamic',

        public: false,
        creationDate: '15/04/2025',
        durationMin: 5,
        audios: {
            pt: {
                fileExt: '.mp3',
                volume: 1.0,
            },
        },
        previewImageFilename: 'dyn1.jpg',
        shortDescHtml: {
            en: 'WIP',
        },
        introHtml: {
            en: 'WIP',
        },
        points: [
            {
                id: '1',
                icon: 'number-1',
                content: {
                    pt: {
                        name: 'Início',
                        transcript: `Bla bla bla bla`,
                    },
                },
                next: '2',
            },
            {
                id: '2',
                icon: 'number-2',
                content: {
                    pt: {
                        name: 'Segundo ponto',
                        transcript: `Bla bla bla bla`,
                    },
                },
                next: '3',
            },
            {
                id: '3',
                icon: 'number-3',
                content: {
                    pt: {
                        name: '3o ponto',
                        transcript: `Bla bla bla bla`,
                    },
                },
                next: '4',
            },
            {
                id: '4',
                icon: 'number-4',
                content: {
                    pt: {
                        name: '4o ponto',
                        transcript: `Bla bla bla bla`,
                    },
                },
                next: '5',
            },
            {
                id: '5',
                content: {
                    pt: {
                        name: '5o ponto',
                        transcript: `Bla bla bla bla`,
                    },
                },
                next: '6',
            },
            {
                id: '6',
                content: {
                    pt: {
                        name: 'Ultimo ponto',
                        transcript: `Bla bla bla bla`,
                    },
                },
            },
        ],
    },

    
    {
        id: 'dyn2',
        name: 'Dynamic Demo 2',
        type: 'dynamic',

        public: false,
        creationDate: '13/06/2025',
        durationMin: 5,
        audios: {
            pt: {
                fileExt: '.mp3',
                volume: 1.0,
            },
        },
        previewImageFilename: 'dyn2.jpg',
        shortDescHtml: {
            en: 'WIP',
        },
        introHtml: {
            en: 'WIP',
        },
        points: [
            {
                id: 'A', icon: 'letter-A', content: { pt: { name: 'A', transcript: `placeholder text` } },
                next: 'B',
            },
            {
                id: 'B', icon: 'letter-B', content: { pt: { name: 'B', transcript: `placeholder text` } },
                next: ['C', 'J'],
            },
            {
                id: 'C', icon: 'letter-C', content: { pt: { name: 'C', transcript: `placeholder text` } },
                next: ['D', 'G'],
            },
            {
                id: 'J', icon: 'letter-J', content: { pt: { name: 'J', transcript: `placeholder text` } },
                next: 'K',
            },
            {
                id: 'K', icon: 'letter-K', content: { pt: { name: 'K', transcript: `placeholder text` } },
                next: 'L',
            },
            {
                id: 'L', icon: 'letter-L', content: { pt: { name: 'L', transcript: `placeholder text` } },
            },
            {
                id: 'D', icon: 'letter-D', content: { pt: { name: 'D', transcript: `placeholder text` } },
                next: 'E',
            },
            {
                id: 'E', icon: 'letter-E', content: { pt: { name: 'E', transcript: `placeholder text` } },
                next: 'F',
            },
            {
                id: 'F', icon: 'letter-F', content: { pt: { name: 'F', transcript: `placeholder text` } },
            },
            {
                id: 'G', icon: 'letter-G', content: { pt: { name: 'G', transcript: `placeholder text` } },
                next: ['H', 'M'],
            },
            {
                id: 'H', icon: 'letter-H', content: { pt: { name: 'H', transcript: `placeholder text` } },
                next: 'I',
            },
            {
                id: 'I', icon: 'letter-I', content: { pt: { name: 'I', transcript: `placeholder text` } },
                next: 'P',
            },
            {
                id: 'P', icon: 'letter-P', content: { pt: { name: 'P', transcript: `placeholder text` } },
            },
            {
                id: 'M', icon: 'letter-M', content: { pt: { name: 'M', transcript: `placeholder text` } },
                next: 'N',
            },
            {
                id: 'N', icon: 'letter-N', content: { pt: { name: 'N', transcript: `placeholder text` } },
                next: 'O',
            },
            {
                id: 'O', icon: 'letter-O', content: { pt: { name: 'O', transcript: `placeholder text` } },
            },
        ],
    },

    
    {
        id: 'dyn3',
        name: 'Dynamic Demo 3',
        type: 'dynamic',

        public: false,
        creationDate: '14/06/2025',
        durationMin: 5,
        audios: {
            pt: {
                fileExt: '.mp3',
                volume: 1.0,
            },
        },
        previewImageFilename: 'dyn3.jpg',
        shortDescHtml: {
            en: 'WIP',
        },
        introHtml: {
            en: 'WIP',
        },
        points: [
            { id: 'A', next: 'B', icon: 'letter-A', content: { pt: { name: 'A', transcript: `placeholder text` } } },
            { id: 'B', next: 'C', icon: 'letter-B', content: { pt: { name: 'B', transcript: `placeholder text` } } },
            { id: 'C', next: ['1', '4'], icon: 'letter-C', content: { pt: { name: 'C', transcript: `placeholder text` } } },
            { id: '1', next: '2', icon: 'number-1', content: { pt: { name: '1', transcript: `placeholder text` } } },
            { id: '2', next: '3', icon: 'number-2', content: { pt: { name: '2', transcript: `placeholder text` } } },
            { id: '3', icon: 'number-3', content: { pt: { name: '3', transcript: `placeholder text` } } },
            { id: '4', icon: 'number-4', next: '5', content: { pt: { name: '4', transcript: `placeholder text` } } },
            { id: '5', icon: 'number-5', content: { pt: { name: '5', transcript: `placeholder text` } } },
        ],
    }
];

export { SOUND_WALKS_DB };
