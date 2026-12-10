import { PilhaEscoposExecucaoInterface } from '../interfaces/pilha-escopos-execucao-interface';

import { FuncaoPadrao } from './estruturas/funcao-padrao';
import { DeleguaFuncao } from './estruturas/delegua-funcao';
import { DescritorTipoClasse } from './estruturas/descritor-tipo-classe';
import { ObjetoDeleguaClasse } from './estruturas/objeto-delegua-classe';
import { AcessoIntervaloVariavel, Leia, SeletorTuplas, Tupla, TuplaN } from '../construtos';
import { construtosDaTupla, ehTupla } from './tuplas';
import { ConstrutoInterface, InterpretadorInterface } from '../interfaces';
import { ErroEmTempoDeExecucao } from '../excecoes';
import { inteiroDeIntervalo } from './indices-vetor';

import * as bibliotecaGlobal from '../bibliotecas/biblioteca-global';

export async function visitarExpressaoAcessoIntervaloVariavel(
    interpretador: InterpretadorInterface,
    expressao: AcessoIntervaloVariavel
): Promise<any> {
    const resultadoEntidade = await interpretador.avaliar(expressao.entidadeChamada);
    const objeto = interpretador.resolverValor(resultadoEntidade);

    let tamanho = 0;
    let itens: any;
    const ehTexto = typeof objeto === 'string';

    // Qualquer tupla pode ser fatiada: `TuplaN` e as de tamanho fixo (issue #1510).
    if (ehTupla(objeto)) {
        itens = construtosDaTupla(objeto);
        tamanho = itens.length;
    } else if (Array.isArray(objeto) || ehTexto) {
        itens = objeto;
        tamanho = objeto.length;
    } else {
        throw new ErroEmTempoDeExecucao(
            expressao.simboloFechamento,
            'Acesso por intervalo só é suportado em vetores, textos e tuplas.',
            expressao.linha
        );
    }

    // Limites e passo devem ser inteiros (issue #1502).
    const avaliarInteiro = async (construto: ConstrutoInterface): Promise<number> => {
        const valor = inteiroDeIntervalo(interpretador.resolverValor(await interpretador.avaliar(construto)));
        if (valor === undefined) {
            throw new ErroEmTempoDeExecucao(
                expressao.simboloFechamento,
                'Somente inteiros podem ser usados nos limites e no passo de um intervalo.',
                expressao.linha
            );
        }

        return valor;
    };

    let passo = 1;
    if (expressao.indicePasso) {
        passo = await avaliarInteiro(expressao.indicePasso);
    }

    if (passo === 0) {
        throw new ErroEmTempoDeExecucao(
            expressao.simboloFechamento,
            'O passo do fatiamento não pode ser zero.',
            expressao.linha
        );
    }

    let inicio = passo > 0 ? 0 : tamanho - 1;
    if (expressao.indiceInicio) {
        inicio = await avaliarInteiro(expressao.indiceInicio);
        if (inicio < 0) inicio = tamanho + inicio;
    }

    let fim = passo > 0 ? tamanho : -1;
    if (expressao.indiceFim) {
        fim = await avaliarInteiro(expressao.indiceFim);
        if (fim < 0) fim = tamanho + fim;
    }

    // Lógica de fatiamento para suportar "passo", pois o TypeScript não suporta nativamente
    const resultadoFatiado: any[] = [];

    if (passo > 0) {
        for (let i = inicio; i < fim; i += passo) {
            if (i >= 0 && i < tamanho) {
                resultadoFatiado.push(itens[i]);
            }
        }
    } else {
        for (let i = inicio; i > fim; i += passo) {
            if (i >= 0 && i < tamanho) {
                resultadoFatiado.push(itens[i]);
            }
        }
    }

    if (ehTupla(objeto)) {
        // Uma fatia com 2 a 10 elementos de uma tupla de tamanho fixo continua de
        // tamanho fixo. Nos demais casos, `TuplaN`.
        if (!(objeto instanceof TuplaN) && resultadoFatiado.length >= 2 && resultadoFatiado.length <= 10) {
            return new SeletorTuplas(...resultadoFatiado) as Tupla;
        }

        return new TuplaN(objeto.hashArquivo, objeto.linha, resultadoFatiado);
    }

    if (ehTexto) return resultadoFatiado.join('');

    return resultadoFatiado;
}

export function carregarBibliotecasGlobais(pilhaEscoposExecucao: PilhaEscoposExecucaoInterface) {
    // Registra a variável e, para funções padrão, guarda o nome com que foram
    // registradas, usado para representá-las como texto (ex.: `escreva(real)`).
    const definir = (nome: string, valor: any) => {
        if (valor instanceof FuncaoPadrao && !valor.nome) {
            valor.nome = nome;
        }

        pilhaEscoposExecucao.definirVariavel(nome, valor);
    };

    definir(
        'aleatorio',
        new FuncaoPadrao(1, bibliotecaGlobal.aleatorio)
    );
    definir(
        'aleatório',
        new FuncaoPadrao(1, bibliotecaGlobal.aleatorio)
    );

    definir(
        'aleatorioEntre',
        new FuncaoPadrao(2, bibliotecaGlobal.aleatorioEntre)
    );
    definir(
        'aleatórioEntre',
        new FuncaoPadrao(2, bibliotecaGlobal.aleatorioEntre)
    );

    definir('algum', new FuncaoPadrao(2, bibliotecaGlobal.algum));

    definir(
        'arredondar',
        new FuncaoPadrao(2, bibliotecaGlobal.arredondar)
    );

    definir('clonar', new FuncaoPadrao(1, bibliotecaGlobal.clonar));

    definir(
        'encontrar',
        new FuncaoPadrao(2, bibliotecaGlobal.encontrar)
    );

    definir(
        'encontrarIndice',
        new FuncaoPadrao(2, bibliotecaGlobal.encontrarIndice)
    );
    definir(
        'encontrarÍndice',
        new FuncaoPadrao(2, bibliotecaGlobal.encontrarIndice)
    );

    definir(
        'encontrarUltimo',
        new FuncaoPadrao(2, bibliotecaGlobal.encontrarUltimo)
    );
    definir(
        'encontrarÚltimo',
        new FuncaoPadrao(2, bibliotecaGlobal.encontrarUltimo)
    );

    definir(
        'encontrarUltimoIndice',
        new FuncaoPadrao(2, bibliotecaGlobal.encontrarUltimoIndice)
    );
    definir(
        'encontrarÚltimoÍndice',
        new FuncaoPadrao(2, bibliotecaGlobal.encontrarUltimoIndice)
    );

    definir(
        'filtrarPor',
        new FuncaoPadrao(2, bibliotecaGlobal.filtrarPor)
    );

    definir(
        'incluido',
        new FuncaoPadrao(2, bibliotecaGlobal.incluido)
    );
    definir(
        'incluído',
        new FuncaoPadrao(2, bibliotecaGlobal.incluido)
    );

    const funcaoInteiro = new FuncaoPadrao(1, bibliotecaGlobal.inteiro);
    (funcaoInteiro as any).MAXIMO = 2147483647;
    (funcaoInteiro as any).MÁXIMO = 2147483647;
    (funcaoInteiro as any).MINIMO = -2147483648;
    (funcaoInteiro as any).MÍNIMO = -2147483648;
    definir('inteiro', funcaoInteiro);

    definir('logico', new FuncaoPadrao(1, bibliotecaGlobal.logico));
    definir('lógico', new FuncaoPadrao(1, bibliotecaGlobal.logico));

    const funcaoLongo = new FuncaoPadrao(1, bibliotecaGlobal.longo);
    (funcaoLongo as any).MAXIMO = globalThis.BigInt('9223372036854775807');
    (funcaoLongo as any).MÁXIMO = globalThis.BigInt('9223372036854775807');
    (funcaoLongo as any).MINIMO = globalThis.BigInt('-9223372036854775808');
    (funcaoLongo as any).MÍNIMO = globalThis.BigInt('-9223372036854775808');
    definir('longo', funcaoLongo);

    definir(
        'intervalo',
        new FuncaoPadrao(3, bibliotecaGlobal.intervalo)
    );

    definir('mapear', new FuncaoPadrao(2, bibliotecaGlobal.mapear));

    definir('maximo', new FuncaoPadrao(1, bibliotecaGlobal.maximo));
    definir('máximo', new FuncaoPadrao(1, bibliotecaGlobal.maximo));

    definir('minimo', new FuncaoPadrao(1, bibliotecaGlobal.minimo));
    definir('mínimo', new FuncaoPadrao(1, bibliotecaGlobal.minimo));

    const funcaoNumero = new FuncaoPadrao(1, bibliotecaGlobal.numero);
    (funcaoNumero as any).MAXIMO = Number.MAX_VALUE;
    (funcaoNumero as any).MÁXIMO = Number.MAX_VALUE;
    (funcaoNumero as any).MINIMO = -Number.MAX_VALUE;
    (funcaoNumero as any).MÍNIMO = -Number.MAX_VALUE;
    definir('numero', funcaoNumero);
    definir('número', funcaoNumero);

    definir('ordenar', new FuncaoPadrao(1, bibliotecaGlobal.ordenar));

    definir(
        'paraCada',
        new FuncaoPadrao(2, bibliotecaGlobal.paraCada)
    );

    definir(
        'primeiroEmCondicao',
        new FuncaoPadrao(2, bibliotecaGlobal.primeiroEmCondicao)
    );
    definir(
        'primeiroEmCondição',
        new FuncaoPadrao(2, bibliotecaGlobal.primeiroEmCondicao)
    );

    const funcaoReal = new FuncaoPadrao(1, bibliotecaGlobal.real);
    (funcaoReal as any).MAXIMO = Number.MAX_VALUE;
    (funcaoReal as any).MÁXIMO = Number.MAX_VALUE;
    (funcaoReal as any).MINIMO = -Number.MAX_VALUE;
    (funcaoReal as any).MÍNIMO = -Number.MAX_VALUE;
    definir('real', funcaoReal);

    definir('reduzir', new FuncaoPadrao(3, bibliotecaGlobal.reduzir));

    definir('somar', new FuncaoPadrao(1, bibliotecaGlobal.somar));

    definir('tamanho', new FuncaoPadrao(1, bibliotecaGlobal.tamanho));

    definir('texto', new FuncaoPadrao(1, bibliotecaGlobal.texto));

    definir('caractere', new FuncaoPadrao(1, bibliotecaGlobal.caractere));

    definir('todos', new FuncaoPadrao(1, bibliotecaGlobal.todos));

    definir(
        'todosEmCondicao',
        new FuncaoPadrao(2, bibliotecaGlobal.todosEmCondicao)
    );
    definir(
        'todosEmCondição',
        new FuncaoPadrao(2, bibliotecaGlobal.todosEmCondicao)
    );

    definir('tupla', new FuncaoPadrao(1, bibliotecaGlobal.tupla));

    definir('vetor', new FuncaoPadrao(1, bibliotecaGlobal.vetor));
}

export function pontoEntradaAjuda(funcao: boolean, topico: any) {
    if (!funcao) {
        return 'Para usar a ajuda, use como uma função: ajuda(objeto).';
    }

    if (!topico) {
        return (
            'Te damos as boas-vindas ao utilitário de ajuda de Delégua!\n\n' +
            'Use ajuda(objeto) para obter informações sobre um objeto, função, classe ou módulo.\n' +
            "Use ajuda('tópico') para obter informações sobre um tópico específico.\n\n"
        );
    }

    return obterTopicoAjuda(topico);
}

export function obterTopicoAjuda(topico: any): string {
    switch (topico.constructor) {
        case Leia:
            return (
                `A instrução 'leia' permite capturar a entrada do usuário durante a execução do programa. ` +
                `Você pode usar 'leia()' para ler uma linha de entrada do usuário e armazená-la em uma variável. ` +
                `Exemplo de uso:\n\n` +
                `\tvar minhaVariavel = leia()\n\n` +
                `Isto irá ler a entrada do usuário e atribuí-la à variável 'minhaVariavel'.`
            );

        case FuncaoPadrao:
            return obterAjudaFuncaoPadrao(topico);

        case DeleguaFuncao:
            const topicoDeleguaFuncao = topico as DeleguaFuncao;
            if (topicoDeleguaFuncao.documentacao?.conteudo) {
                const conteudo = topicoDeleguaFuncao.documentacao.conteudo;
                return Array.isArray(conteudo) ? conteudo.join('\n') : String(conteudo);
            }
            return `Função '${topicoDeleguaFuncao.nome}' — sem documentação disponível.`;

        case ObjetoDeleguaClasse:
            return obterAjudaDescritor((topico as ObjetoDeleguaClasse).classe, false);

        case DescritorTipoClasse:
            return obterAjudaDescritor(topico as DescritorTipoClasse, true);

        case String: {
            const chave = (topico as string)
                .trim()
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');
            return obterAjudaTemaClasse(chave);
        }

        default:
            console.log(topico);
            return `Desculpe, não há documentação disponível para o tópico solicitado no momento.`;
    }
}

function obterAjudaTemaClasse(chave: string): string {
    switch (chave) {
        case 'classe':
            return (
                `A palavra-chave 'classe' declara um novo tipo em Delégua.\n\n` +
                `Sintaxe:\n` +
                `\tclasse NomeDaClasse {\n` +
                `\t\t// propriedades e métodos\n` +
                `\t}\n\n` +
                `Exemplo:\n` +
                `\tclasse Animal {\n` +
                `\t\tnome: texto\n` +
                `\t\temitirSom() { escreva("...") }\n` +
                `\t}\n\n` +
                `Ver também: 'herda', 'mescla', 'classe abstrata', 'classe estrangeira'.`
            );

        case 'classe abstrata':
            return (
                `Uma 'classe abstrata' não pode ser instanciada diretamente — serve apenas como\n` +
                `base para outras classes. Ela pode declarar métodos abstratos no bloco 'abstrato',\n` +
                `que devem ser implementados pelas subclasses.\n\n` +
                `Sintaxe:\n` +
                `\tclasse abstrata NomeDaClasse {\n` +
                `\t\tabstrato {\n` +
                `\t\t\tnomeDoMetodo()\n` +
                `\t\t}\n` +
                `\t}\n\n` +
                `Exemplo:\n` +
                `\tclasse abstrata Forma {\n` +
                `\t\tabstrato { area() }\n` +
                `\t}\n` +
                `\tclasse Circulo herda Forma {\n` +
                `\t\tradio: numero\n` +
                `\t\tarea() { retorna 3.14 * radio * radio }\n` +
                `\t}\n\n` +
                `Ver também: 'classe', 'herda'.`
            );

        case 'classe estrangeira':
            return (
                `Uma 'classe estrangeira' é um invólucro ao redor de uma classe JavaScript externa.\n` +
                `Permite usar código JS dentro de Delégua sem reimplementação.\n\n` +
                `Sintaxe:\n` +
                `\tclasse estrangeira NomeDaClasse { }\n\n` +
                `Exemplo:\n` +
                `\tclasse estrangeira Buffer { }\n\n` +
                `Nota: o corpo da classe estrangeira geralmente fica vazio; a implementação\n` +
                `é fornecida pelo módulo JavaScript correspondente.\n\n` +
                `Ver também: 'classe'.`
            );

        case 'herda':
            return (
                `A palavra-chave 'herda' estabelece herança entre classes.\n` +
                `Delégua suporta herança múltipla: separe as superclasses por vírgula.\n\n` +
                `Sintaxe:\n` +
                `\tclasse Subclasse herda Pai {\n` +
                `\t\t// pode chamar super.metodo() ou super.construtor()\n` +
                `\t}\n\n` +
                `\tclasse Subclasse herda PaiA, PaiB { }\n\n` +
                `Exemplo:\n` +
                `\tclasse Animal {\n` +
                `\t\temitirSom() { escreva("...") }\n` +
                `\t}\n` +
                `\tclasse Cachorro herda Animal {\n` +
                `\t\temitirSom() { escreva("Au!") }\n` +
                `\t}\n\n` +
                `A resolução de métodos segue a linearização C3 (MRO), assim como em Python.\n\n` +
                `Ver também: 'classe', 'mescla'.`
            );

        case 'mescla':
            return (
                `A palavra-chave 'mescla' incorpora um ou mais mixins na classe.\n` +
                `Mixins adicionam métodos à classe sem criar uma relação de herança formal.\n` +
                `Os métodos da classe têm prioridade sobre os métodos do mixin.\n\n` +
                `Sintaxe:\n` +
                `\tclasse MinhaClasse mescla Mixin1, Mixin2 {\n` +
                `\t\t// métodos locais têm prioridade\n` +
                `\t}\n\n` +
                `Exemplo:\n` +
                `\tclasse Registravel {\n` +
                `\t\tregistrar(msg: texto) { escreva("[LOG] " + msg) }\n` +
                `\t}\n` +
                `\tclasse Servico mescla Registravel {\n` +
                `\t\texecutar() { registrar("executando") }\n` +
                `\t}\n\n` +
                `Ver também: 'classe', 'herda'.`
            );

        case 'extensao':
            return (
                `A declaração 'extensão' adiciona métodos a um tipo existente sem modificar sua\n` +
                `definição original. Útil para enriquecer tipos embutidos ou tipos de terceiros.\n\n` +
                `Sintaxe:\n` +
                `\textensão de NomeDoTipo {\n` +
                `\t\tnovoMetodo() { ... }\n` +
                `\t}\n\n` +
                `Com escopo global (disponível em todos os módulos):\n` +
                `\textensão global de NomeDoTipo {\n` +
                `\t\tnovoMetodo() { ... }\n` +
                `\t}\n\n` +
                `Exemplo:\n` +
                `\textensão de texto {\n` +
                `\t\tgritarMaiusculas() { retorna isto.maiusculas() + "!!!" }\n` +
                `\t}\n` +
                `\tvar s = "olá"\n` +
                `\tescreva(s.gritarMaiusculas())  // OLÁ!!!\n\n` +
                `Ver também: 'classe'.`
            );

        case 'assercao':
            return (
                `A instrução 'asserção' valida uma condição em tempo de execução.\n` +
                `Se condição for falsa, execução falha com erro.\n\n` +
                `Sintaxe:\n` +
                `\tasserção condicao\n` +
                `\tasserção(condicao)\n` +
                `\tasserção(condicao, "mensagem de erro")\n\n` +
                `Exemplo:\n` +
                `\tvar idade = 20\n` +
                `\tasserção idade >= 18\n` +
                `\tasserção(idade >= 18, "idade precisa ser maior de idade")\n\n` +
                `Internamente, primeira implementação usa fluxo equivalente a 'se' + 'falhar'.\n\n` +
                `Ver também: 'falhar'.`
            );

        default:
            return `Desculpe, não há documentação disponível para o tópico '${chave}' no momento.`;
    }
}

function obterConteudoDoc(documentacao: { conteudo: any } | undefined): string {
    if (!documentacao) return '';
    return Array.isArray(documentacao.conteudo)
        ? documentacao.conteudo.join('\n')
        : String(documentacao.conteudo);
}

function obterAjudaDescritor(descritor: DescritorTipoClasse, estatico: boolean): string {
    const nome = descritor.simboloOriginal?.lexema ?? 'Objeto';
    const qualificador = estatico ? ' (estático)' : '';
    const linhas: string[] = [`Classe ${nome}${qualificador}`];

    const propriedadesVisiveis = descritor.propriedades.filter(
        (p) => p.acesso === 'publico' && p.estatico === estatico
    );
    if (propriedadesVisiveis.length > 0) {
        linhas.push('\nPropriedades:');
        for (const prop of propriedadesVisiveis) {
            const doc = obterConteudoDoc(prop.documentacao);
            linhas.push(`  ${prop.nome.lexema}${doc ? ` — ${doc}` : ''}`);
        }
    }

    const nomesMetodos = Object.keys(descritor.metodos);
    if (nomesMetodos.length > 0) {
        linhas.push('\nMétodos:');
        for (const nomeMetodo of nomesMetodos) {
            const metodo = descritor.metodos[nomeMetodo];
            const funcao = Array.isArray(metodo) ? metodo[0] : metodo;
            const doc = obterConteudoDoc(funcao.documentacao);
            linhas.push(`  ${nomeMetodo}()${doc ? ` — ${doc}` : ''}`);
        }
    }

    return linhas.join('\n');
}

function obterAjudaFuncaoPadrao(funcaoPadrao: FuncaoPadrao): string {
    // Tentamos identificar a função pela aridade e pela implementação
    const aridade = funcaoPadrao.valorAridade;
    const implementacao = funcaoPadrao.funcao;

    // Mapeamento de funções por nome
    const nomeFuncao = (Object.keys(bibliotecaGlobal) as Array<keyof typeof bibliotecaGlobal>).find(
        (chave) => bibliotecaGlobal[chave] === implementacao
    );

    if (!nomeFuncao) {
        return 'Função não identificada. Não há documentação disponível.';
    }

    switch (nomeFuncao) {
        case 'aleatorio':
            return (
                `# aleatorio()\n\n` +
                `Retorna um número aleatório entre 0 e 1.\n\n` +
                `**Sintaxe:** aleatorio()\n\n` +
                `**Retorno:** Número real entre 0 (inclusivo) e 1 (exclusivo).\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeroSorteado = aleatorio()\n` +
                `\tescreva(numeroSorteado) // Pode retornar algo como 0.4829374657\n`
            );

        case 'aleatorioEntre':
            return (
                `# aleatorioEntre(minimo, maximo)\n\n` +
                `Retorna um número aleatório inteiro de acordo com os parâmetros passados.\n` +
                `Mínimo (inclusivo) - Máximo (exclusivo).\n\n` +
                `**Sintaxe:** aleatorioEntre(minimo: número, maximo: número)\n\n` +
                `**Parâmetros:**\n` +
                `  - minimo: O valor mínimo (inclusivo)\n` +
                `  - maximo: O valor máximo (exclusivo)\n\n` +
                `**Retorno:** Número inteiro entre minimo e maximo-1.\n\n` +
                `**Exemplo:**\n` +
                `\tvar dado = aleatorioEntre(1, 7)\n` +
                `\tescreva(dado) // Retorna um número entre 1 e 6\n`
            );

        case 'algum':
            return (
                `# algum(vetor, funcaoPesquisa)\n\n` +
                `Verifica se algum dos elementos do vetor satisfaz a condição definida pela função de pesquisa.\n\n` +
                `**Sintaxe:** algum(vetor: qualquer[], funcaoPesquisa: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoPesquisa: Função que recebe um elemento e retorna verdadeiro ou falso\n\n` +
                `**Retorno:** Verdadeiro se pelo menos um elemento satisfaz a condição, falso caso contrário.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [1, 2, 3, 4, 5]\n` +
                `\tvar temPar = algum(numeros, funcao(n) { retorna n % 2 == 0 })\n` +
                `\tescreva(temPar) // verdadeiro\n`
            );

        case 'clonar':
            return (
                `# clonar(valor)\n\n` +
                `Clona profundamente uma variável ou constante em Delégua, criando uma cópia independente.\n\n` +
                `**Sintaxe:** clonar(valor: qualquer)\n\n` +
                `**Parâmetros:**\n` +
                `  - valor: O valor a ser clonado (vetor, dicionário, objeto, tupla, etc.)\n\n` +
                `**Retorno:** Uma cópia profunda do valor fornecido.\n\n` +
                `**Exemplo:**\n` +
                `\tvar original = [1, 2, [3, 4]]\n` +
                `\tvar copia = clonar(original)\n` +
                `\tcopia[2][0] = 99\n` +
                `\tescreva(original[2][0]) // 3 (não foi modificado)\n` +
                `\tescreva(copia[2][0]) // 99\n`
            );

        case 'encontrar':
            return (
                `# encontrar(vetor, funcaoPesquisa)\n\n` +
                `Encontra o primeiro elemento de um vetor cuja função de pesquisa retorne verdadeiro.\n\n` +
                `**Sintaxe:** encontrar(vetor: qualquer[], funcaoPesquisa: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoPesquisa: Função que recebe um elemento e retorna verdadeiro ou falso\n\n` +
                `**Retorno:** O primeiro elemento que satisfaz a condição, ou nulo se nenhum elemento for encontrado.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [1, 3, 5, 8, 10]\n` +
                `\tvar primeiroPar = encontrar(numeros, funcao(n) { retorna n % 2 == 0 })\n` +
                `\tescreva(primeiroPar) // 8\n`
            );

        case 'encontrarIndice':
            return (
                `# encontrarIndice(vetor, funcaoPesquisa)\n\n` +
                `Encontra o índice do primeiro elemento de um vetor cuja função de pesquisa retorne verdadeiro.\n\n` +
                `**Sintaxe:** encontrarIndice(vetor: qualquer[], funcaoPesquisa: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoPesquisa: Função que recebe um elemento e retorna verdadeiro ou falso\n\n` +
                `**Retorno:** O índice do primeiro elemento que satisfaz a condição, ou -1 se nenhum elemento for encontrado.\n\n` +
                `**Exemplo:**\n` +
                `\tvar frutas = ["maçã", "banana", "laranja"]\n` +
                `\tvar indice = encontrarIndice(frutas, funcao(f) { retorna f == "banana" })\n` +
                `\tescreva(indice) // 1\n`
            );

        case 'encontrarUltimo':
            return (
                `# encontrarUltimo(vetor, funcaoPesquisa)\n\n` +
                `Encontra o último elemento de um vetor cuja função de pesquisa retorne verdadeiro.\n\n` +
                `**Sintaxe:** encontrarUltimo(vetor: qualquer[], funcaoPesquisa: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoPesquisa: Função que recebe um elemento e retorna verdadeiro ou falso\n\n` +
                `**Retorno:** O último elemento que satisfaz a condição, ou nulo se nenhum elemento for encontrado.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [2, 4, 6, 7, 9]\n` +
                `\tvar ultimoPar = encontrarUltimo(numeros, funcao(n) { retorna n % 2 == 0 })\n` +
                `\tescreva(ultimoPar) // 6\n`
            );

        case 'encontrarUltimoIndice':
            return (
                `# encontrarUltimoIndice(vetor, funcaoPesquisa)\n\n` +
                `Encontra o índice do último elemento de um vetor cuja função de pesquisa retorne verdadeiro.\n\n` +
                `**Sintaxe:** encontrarUltimoIndice(vetor: qualquer[], funcaoPesquisa: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoPesquisa: Função que recebe um elemento e retorna verdadeiro ou falso\n\n` +
                `**Retorno:** O índice do último elemento que satisfaz a condição, ou nulo se nenhum elemento for encontrado.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [2, 4, 6, 7, 9]\n` +
                `\tvar indiceUltimoPar = encontrarUltimoIndice(numeros, funcao(n) { retorna n % 2 == 0 })\n` +
                `\tescreva(indiceUltimoPar) // 2\n`
            );

        case 'filtrarPor':
            return (
                `# filtrarPor(vetor, funcaoFiltragem)\n\n` +
                `Cria um novo vetor com todos os elementos que passam no teste implementado pela função de filtragem.\n\n` +
                `**Sintaxe:** filtrarPor(vetor: qualquer[], funcaoFiltragem: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoFiltragem: Função que recebe um elemento e retorna verdadeiro ou falso\n\n` +
                `**Retorno:** Novo vetor contendo apenas os elementos que satisfazem a condição.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [1, 2, 3, 4, 5, 6]\n` +
                `\tvar pares = filtrarPor(numeros, funcao(n) { retorna n % 2 == 0 })\n` +
                `\tescreva(pares) // [2, 4, 6]\n`
            );

        case 'incluido':
            return (
                `# incluido(vetor, valor)\n\n` +
                `Verifica se um valor está incluído em um vetor.\n\n` +
                `**Sintaxe:** incluido(vetor: qualquer[], valor: qualquer)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - valor: O valor a ser procurado\n\n` +
                `**Retorno:** Verdadeiro se o valor estiver no vetor, falso caso contrário.\n\n` +
                `**Exemplo:**\n` +
                `\tvar frutas = ["maçã", "banana", "laranja"]\n` +
                `\tescreva(incluido(frutas, "banana")) // verdadeiro\n` +
                `\tescreva(incluido(frutas, "uva")) // falso\n`
            );

        case 'inteiro':
            return (
                `# inteiro(valor)\n\n` +
                `Converte um valor em um número inteiro de 32 bits.\n\n` +
                `**Sintaxe:** inteiro(valor: número | texto)\n\n` +
                `**Parâmetros:**\n` +
                `  - valor: O valor a ser convertido (número ou texto)\n\n` +
                `**Retorno:** Número inteiro correspondente ao valor fornecido.\n\n` +
                `**Constantes:**\n` +
                `  - inteiro.MAXIMO (ou inteiro.MÁXIMO): 2147483647 (maior valor possível)\n` +
                `  - inteiro.MINIMO (ou inteiro.MÍNIMO): -2147483648 (menor valor possível)\n\n` +
                `**Exemplo:**\n` +
                `\tescreva(inteiro(3.14)) // 3\n` +
                `\tescreva(inteiro("42")) // 42\n` +
                `\tescreva(inteiro("3.99")) // 3\n` +
                `\tescreva(inteiro.MAXIMO) // 2147483647\n` +
                `\tescreva(inteiro.MINIMO) // -2147483648\n`
            );

        case 'intervalo':
            return (
                `# intervalo(valorInicial, valorFinal)\n\n` +
                `Cria um vetor com números inteiros no intervalo especificado.\n` +
                `O valor inicial é inclusivo e o valor final é exclusivo.\n\n` +
                `**Sintaxe:** intervalo(valorInicial: número, valorFinal: número)\n\n` +
                `**Parâmetros:**\n` +
                `  - valorInicial: O valor inicial (inclusivo)\n` +
                `  - valorFinal: O valor final (exclusivo)\n\n` +
                `**Retorno:** Vetor com os números no intervalo especificado.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = intervalo(1, 6)\n` +
                `\tescreva(numeros) // [1, 2, 3, 4, 5]\n`
            );

        case 'longo':
            return (
                `# longo(valor)\n\n` +
                `Converte um valor em um número inteiro de 64 bits (longo).\n\n` +
                `**Sintaxe:** longo(valor: número | texto)\n\n` +
                `**Parâmetros:**\n` +
                `  - valor: O valor a ser convertido (número ou texto)\n\n` +
                `**Retorno:** Número inteiro de 64 bits correspondente ao valor fornecido.\n\n` +
                `**Constantes:**\n` +
                `  - longo.MAXIMO (ou longo.MÁXIMO): 9223372036854775807 (maior valor possível)\n` +
                `  - longo.MINIMO (ou longo.MÍNIMO): -9223372036854775808 (menor valor possível)\n\n` +
                `**Exemplo:**\n` +
                `\tescreva(longo(3.14)) // 3\n` +
                `\tescreva(longo("9000000000")) // 9000000000\n` +
                `\tescreva(longo.MAXIMO) // 9223372036854775807\n` +
                `\tescreva(longo.MINIMO) // -9223372036854775808\n`
            );

        case 'mapear':
            return (
                `# mapear(vetor, funcaoMapeamento)\n\n` +
                `Cria um novo vetor com os resultados da aplicação de uma função a cada elemento do vetor original.\n\n` +
                `**Sintaxe:** mapear(vetor: qualquer[], funcaoMapeamento: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoMapeamento: Função que recebe um elemento e retorna um novo valor\n\n` +
                `**Retorno:** Novo vetor com os valores transformados.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [1, 2, 3, 4]\n` +
                `\tvar quadrados = mapear(numeros, funcao(n) { retorna n * n })\n` +
                `\tescreva(quadrados) // [1, 4, 9, 16]\n`
            );

        case 'maximo':
            return `# maximo(vetor)\n\nRetorna o maior valor encontrado em um vetor de números.`;

        case 'minimo':
            return `# minimo(vetor)\n\nRetorna o menor valor encontrado em um vetor de números.`;

        case 'numero':
            return (
                `# numero(valor)\n\n` +
                `Converte um valor em um número de ponto flutuante de 64 bits.\n\n` +
                `**Sintaxe:** numero(valor: número | texto)\n\n` +
                `**Parâmetros:**\n` +
                `  - valor: O valor a ser convertido\n\n` +
                `**Retorno:** Número correspondente ao valor fornecido.\n\n` +
                `**Constantes:**\n` +
                `  - numero.MAXIMO (ou numero.MÁXIMO / número.MÁXIMO): maior valor finito representável\n` +
                `  - numero.MINIMO (ou numero.MÍNIMO / número.MÍNIMO): menor valor finito representável (mais negativo)\n\n` +
                `**Exemplo:**\n` +
                `\tescreva(numero("3.14")) // 3.14\n` +
                `\tescreva(numero("42")) // 42\n` +
                `\tescreva(numero(5)) // 5\n` +
                `\tescreva(numero.MAXIMO) // 1.7976931348623157e+308\n` +
                `\tescreva(numero.MINIMO) // -1.7976931348623157e+308\n`
            );

        case 'ordenar':
            return (
                `# ordenar(vetor)\n\n` +
                `Ordena os elementos de um vetor em ordem crescente (números) ou alfabética (textos).\n\n` +
                `**Sintaxe:** ordenar(vetor: qualquer[])\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n\n` +
                `**Retorno:** O mesmo vetor, agora ordenado.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [5, 2, 8, 1, 9]\n` +
                `\tordenar(numeros)\n` +
                `\tescreva(numeros) // [1, 2, 5, 8, 9]\n`
            );

        case 'paraCada':
            return (
                `# paraCada(vetor, funcao)\n\n` +
                `Executa uma função para cada elemento do vetor.\n\n` +
                `**Sintaxe:** paraCada(vetor: qualquer[], funcao: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcao: Função a ser executada para cada elemento\n\n` +
                `**Retorno:** Nenhum (undefined).\n\n` +
                `**Exemplo:**\n` +
                `\tvar nomes = ["Ana", "Bruno", "Carlos"]\n` +
                `\tparaCada(nomes, funcao(nome) {\n` +
                `\t\tescreva("Olá, " + nome)\n` +
                `\t})\n`
            );

        case 'primeiroEmCondicao':
            return (
                `# primeiroEmCondicao(vetor, funcaoFiltragem)\n\n` +
                `Retorna o primeiro elemento que satisfaz a condição especificada pela função de filtragem.\n\n` +
                `**Sintaxe:** primeiroEmCondicao(vetor: qualquer[], funcaoFiltragem: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoFiltragem: Função que recebe um elemento e retorna verdadeiro ou falso\n\n` +
                `**Retorno:** O primeiro elemento que satisfaz a condição, ou undefined se nenhum for encontrado.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [1, 3, 5, 8, 10]\n` +
                `\tvar resultado = primeiroEmCondicao(numeros, funcao(n) { retorna n > 5 })\n` +
                `\tescreva(resultado) // 8\n`
            );

        case 'real':
            return (
                `# real(valor)\n\n` +
                `Converte um valor em um número real (ponto flutuante de 64 bits). Equivalente a numero().\n\n` +
                `**Sintaxe:** real(valor: número | texto)\n\n` +
                `**Parâmetros:**\n` +
                `  - valor: O valor a ser convertido\n\n` +
                `**Retorno:** Número real correspondente ao valor fornecido.\n\n` +
                `**Constantes:**\n` +
                `  - real.MAXIMO (ou real.MÁXIMO): maior valor finito representável\n` +
                `  - real.MINIMO (ou real.MÍNIMO): menor valor finito representável (mais negativo)\n\n` +
                `**Exemplo:**\n` +
                `\tescreva(real("3.14")) // 3.14\n` +
                `\tescreva(real(42)) // 42.0\n` +
                `\tescreva(real.MAXIMO) // 1.7976931348623157e+308\n` +
                `\tescreva(real.MINIMO) // -1.7976931348623157e+308\n`
            );

        case 'reduzir':
            return (
                `# reduzir(vetor, funcaoReducao, valorInicial)\n\n` +
                `Aplica uma função a um acumulador e cada elemento do vetor para reduzi-lo a um único valor.\n\n` +
                `**Sintaxe:** reduzir(vetor: qualquer[], funcaoReducao: função, valorInicial?: qualquer)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoReducao: Função que recebe (acumulador, elemento) e retorna novo valor do acumulador\n` +
                `  - valorInicial: (Opcional) Valor inicial do acumulador\n\n` +
                `**Retorno:** Valor final do acumulador.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [1, 2, 3, 4]\n` +
                `\tvar soma = reduzir(numeros, funcao(acc, n) { retorna acc + n }, 0)\n` +
                `\tescreva(soma) // 10\n`
            );

        case 'somar':
            return `# somar(vetor)\n\nRetorna a soma de todos os elementos de um vetor numérico.`;

        case 'tamanho':
            return (
                `# tamanho(objeto)\n\n` +
                `Retorna o tamanho de um objeto (vetor, texto, função, etc.).\n\n` +
                `**Sintaxe:** tamanho(objeto: qualquer)\n\n` +
                `**Parâmetros:**\n` +
                `  - objeto: O objeto cujo tamanho será medido\n\n` +
                `**Retorno:** Para vetores e textos, retorna o número de elementos/caracteres. ` +
                `Para funções, retorna o número de parâmetros.\n\n` +
                `**Exemplo:**\n` +
                `\tescreva(tamanho([1, 2, 3])) // 3\n` +
                `\tescreva(tamanho("Delégua")) // 7\n`
            );

        case 'texto':
            return (
                `# texto(valor)\n\n` +
                `Transforma o valor ou variável em texto.\n\n` +
                `**Sintaxe:** texto(valor: qualquer)\n\n` +
                `**Parâmetros:**\n` +
                `  - valor: O valor a ser convertido em texto\n\n` +
                `**Retorno:** Representação em texto do valor fornecido.\n\n` +
                `**Exemplo:**\n` +
                `\tescreva(texto(42)) // "42"\n` +
                `\tescreva(texto(verdadeiro)) // "verdadeiro"\n` +
                `\tescreva(texto([1, 2, 3])) // "[1, 2, 3]"\n`
            );

        case 'todosEmCondicao':
            return (
                `# todosEmCondicao(vetor, funcaoCondicional)\n\n` +
                `Retorna verdadeiro se todos os elementos do vetor satisfazem a condição especificada pela função.\n\n` +
                `**Sintaxe:** todosEmCondicao(vetor: qualquer[], funcaoCondicional: função)\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor de elementos\n` +
                `  - funcaoCondicional: Função que recebe um elemento e retorna verdadeiro ou falso\n\n` +
                `**Retorno:** Verdadeiro se todos os elementos satisfazem a condição, falso caso contrário.\n\n` +
                `**Exemplo:**\n` +
                `\tvar numeros = [2, 4, 6, 8]\n` +
                `\tvar todosPares = todosEmCondicao(numeros, funcao(n) { retorna n % 2 == 0 })\n` +
                `\tescreva(todosPares) // verdadeiro\n`
            );

        case 'tupla':
            return (
                `# tupla(vetor)\n\n` +
                `Transforma um vetor de elementos em uma tupla de N elementos, sendo N a largura do vetor.\n` +
                `Tuplas são estruturas imutáveis de tamanho fixo.\n\n` +
                `**Sintaxe:** tupla(vetor: qualquer[])\n\n` +
                `**Parâmetros:**\n` +
                `  - vetor: Um vetor com 2 a 10 elementos\n\n` +
                `**Retorno:** Uma tupla (Dupla, Trio, Quarteto, etc.) correspondente ao vetor.\n\n` +
                `**Exemplo:**\n` +
                `\tvar coordenadas = tupla([10, 20])\n` +
                `\tescreva(coordenadas.primeiro) // 10\n` +
                `\tescreva(coordenadas.segundo) // 20\n`
            );

        default:
            return (
                `Função global identificada, mas documentação específica não disponível.\n` +
                `Aridade: ${aridade} parâmetro(s).`
            );
    }
}
