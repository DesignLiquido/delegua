import {
    AcessoIndiceVariavel,
    AcessoMetodo,
    AcessoMetodoOuPropriedade,
    AcessoPropriedade,
    Agrupamento,
    ArgumentoReferenciaFuncao,
    AtribuicaoPorIndice,
    AtribuicaoMultipla,
    Atribuir,
    Binario,
    Chamada,
    ComentarioComoConstruto,
    Deceto,
    DefinirValor,
    Dicionario,
    Dupla,
    Elvis,
    ExpressaoRegular,
    FuncaoConstruto,
    Isto,
    Leia,
    Literal,
    Logico,
    Noneto,
    Octeto,
    Quarteto,
    Quinteto,
    ReferenciaFuncao,
    Separador,
    Septeto,
    SeTernario,
    Sexteto,
    TipoDe,
    Trio,
    TuplaN,
    Unario,
    Variavel,
    Vetor,
} from '../construtos';
import {
    Ajuda,
    Bloco,
    Classe,
    Comentario,
    Const,
    ConstMultiplo,
    Continua,
    Declaracao,
    Enquanto,
    Escolha,
    Escreva,
    EscrevaMesmaLinha,
    Expressao,
    Falhar,
    Fazer,
    FuncaoDeclaracao,
    Importar,
    Para,
    ParaCada,
    Retorna,
    Se,
    Sustar,
    TendoComo,
    Tente,
    TextoDocumentacao,
    Var,
    VarMultiplo,
} from '../declaracoes';
import { SimboloInterface } from '../interfaces';
import { CaminhoEscolha, ConstrutoInterface } from '../interfaces/construtos';
import tiposDeSimbolos from '../tipos-de-simbolos/delegua';

// O `%` de AssemblyScript tem o sinal do dividendo; o de Delégua, o do divisor.
const FUNCAO_RESTO =
    'function restoDelegua<T>(a: T, b: T): T {\n' +
    '    const resto: T = (a % b) as T;\n' +
    '    return resto != 0 && resto < 0 != b < 0 ? ((resto + b) as T) : resto;\n' +
    '}\n\n';

// A divisão de inteiros de AssemblyScript trunca; a divisão inteira de Delégua arredonda para baixo.
const FUNCAO_DIVISAO_INTEIRA =
    'function divisaoInteiraDelegua<T>(a: T, b: T): T {\n' +
    '    if (isFloat<T>()) return Math.floor((a as f64) / (b as f64)) as T;\n' +
    '    const quociente: T = (a / b) as T;\n' +
    '    return a % b != 0 && a < 0 != b < 0 ? ((quociente - 1) as T) : quociente;\n' +
    '}\n\n';

export class TradutorAssemblyScript {
    indentacao: number = 0;
    declaracoesDeClasses: Classe[];
    // Indicam que o código traduzido usa as funções auxiliares acima.
    protected usaFuncaoResto: boolean = false;
    protected usaFuncaoDivisaoInteira: boolean = false;

    traduzirSimboloOperador(operador: SimboloInterface): string {
        switch (operador.tipo) {
            case tiposDeSimbolos.ADICAO:
                return '+';
            case tiposDeSimbolos.BIT_AND:
                return '&';
            case tiposDeSimbolos.BIT_OR:
                return '|';
            case tiposDeSimbolos.CIRCUMFLEXO:
                return '^';
            case tiposDeSimbolos.BIT_NOT:
                return '~';
            case tiposDeSimbolos.DIFERENTE:
                return '!=';
            case tiposDeSimbolos.DIVISAO:
                return '/';
            case tiposDeSimbolos.E:
                return '&&';
            case tiposDeSimbolos.EXPONENCIACAO:
                return '**';
            case tiposDeSimbolos.IGUAL:
                return '=';
            case tiposDeSimbolos.IGUAL_IGUAL:
                return '==';
            case tiposDeSimbolos.MAIOR:
                return '>';
            case tiposDeSimbolos.MAIOR_IGUAL:
                return '>=';
            case tiposDeSimbolos.MENOR:
                return '<';
            case tiposDeSimbolos.MENOR_IGUAL:
                return '<=';
            case tiposDeSimbolos.MODULO:
                return '%';
            case tiposDeSimbolos.MULTIPLICACAO:
                return '*';
            case tiposDeSimbolos.OU:
                return '||';
            case tiposDeSimbolos.MENOR_MENOR:
                return '<<';
            case tiposDeSimbolos.MAIOR_MAIOR:
                return '>>';
            case tiposDeSimbolos.NEGACAO:
                return '!';
            case tiposDeSimbolos.SUBTRACAO:
                return '-';
        }
    }

    traduzirFuncoesNativas(metodo: string): string {
        switch (metodo.toLowerCase()) {
            // Array methods
            case 'adicionar':
            case 'empilhar':
                return 'push';
            case 'concatenar':
                return 'concat';
            case 'fatiar':
                return 'slice';
            case 'inclui':
            case 'incluido':
                return 'includes';
            case 'inverter':
                return 'reverse';
            case 'juntar':
                return 'join';
            case 'ordenar':
                return 'sort';
            case 'removerprimeiro':
                return 'shift';
            case 'removerultimo':
                return 'pop';
            case 'tamanho':
                return 'length';
            case 'indice':
            case 'indiceode':
                return 'indexOf';
            // String methods
            case 'maiusculo':
                return 'toUpperCase';
            case 'minusculo':
                return 'toLowerCase';
            case 'substituir':
                return 'replace';
            case 'trimcomeco':
                return 'trimStart';
            case 'trimfim':
                return 'trimEnd';
            case 'trim':
                return 'trim';
            case 'comeca':
                return 'startsWith';
            case 'termina':
                return 'endsWith';
            case 'contém':
            case 'contem':
                return 'includes';
            // Math constants and methods (would need Math. prefix in AS)
            case 'abs':
            case 'absoluto':
                return 'Math.abs';
            case 'ceil':
            case 'teto':
                return 'Math.ceil';
            case 'floor':
            case 'piso':
                return 'Math.floor';
            case 'round':
            case 'arredondar':
                return 'Math.round';
            case 'sqrt':
            case 'raizquadrada':
                return 'Math.sqrt';
            case 'pow':
            case 'potencia':
                return 'Math.pow';
            case 'max':
            case 'maximo':
                return 'Math.max';
            case 'min':
            case 'minimo':
                return 'Math.min';
            case 'sin':
            case 'seno':
                return 'Math.sin';
            case 'cos':
            case 'cosseno':
                return 'Math.cos';
            case 'tan':
            case 'tangente':
                return 'Math.tan';
            case 'pi':
                return 'Math.PI';
            case 'e':
                return 'Math.E';
            default:
                return metodo;
        }
    }

    traduzirFuncaoNativaGlobal(nomeFuncao: string, argumentos: string[]): string | null {
        switch (nomeFuncao.toLowerCase()) {
            // Math functions
            case 'aleatorio':
                return `Math.random()`;
            case 'aleatorioEntre':
            case 'aleatorioentre':
                if (argumentos.length >= 2) {
                    return `(Math.random() * (${argumentos[1]} - ${argumentos[0]}) + ${argumentos[0]})`;
                }
                return null;
            case 'arredondar':
                return argumentos.length > 0 ? `Math.round(${argumentos[0]})` : null;
            case 'inteiro':
                return argumentos.length > 0 ? `Math.trunc(${argumentos[0]})` : null;
            case 'numero':
                return argumentos.length > 0 ? `Number(${argumentos[0]})` : null;
            // Caractere (issue #1537).
            case 'caractere':
            case 'texto':
                return argumentos.length > 0 ? `String(${argumentos[0]})` : null;
            case 'longo':
                return argumentos.length > 0 ? `parseInt(${argumentos[0]})` : null;
            case 'real':
                return argumentos.length > 0 ? `parseFloat(${argumentos[0]})` : null;
            // Array functions
            case 'tamanho':
                return argumentos.length > 0 ? `(${argumentos[0]}).length` : null;
            case 'intervalo':
                // intervalo(inicio, fim, passo?) - returns array of numbers
                if (argumentos.length >= 2) {
                    if (argumentos.length >= 3) {
                        return `Array.from({length: (${argumentos[1]} - ${argumentos[0]}) / ${argumentos[2]}}, (_, i) => ${argumentos[0]} + i * ${argumentos[2]})`;
                    }
                    return `Array.from({length: ${argumentos[1]} - ${argumentos[0]}}, (_, i) => ${argumentos[0]} + i)`;
                }
                return null;
            case 'maximo':
                return argumentos.length > 0 ? `Math.max(...${argumentos[0]})` : null;
            case 'minimo':
                return argumentos.length > 0 ? `Math.min(...${argumentos[0]})` : null;
            // These need custom implementation or are too complex for Phase 5
            case 'mapear':
            case 'filtrarPor':
            case 'reduzir':
            case 'ordenar':
            case 'encontrar':
            case 'encontrarIndice':
            case 'incluido':
            case 'todos':
            case 'algum':
                // These would require closures/lambda support - not easily translated
                return null;
            default:
                return null;
        }
    }

    traduzirConstrutoArgumentoReferenciaFuncao(
        argumentoReferenciaFuncao: ArgumentoReferenciaFuncao,
        argumentos: ConstrutoInterface[]
    ): string {
        const argumentosResolvidos: string[] = [];
        for (const argumento of argumentos) {
            const argumentoResolvido =
                this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            argumentosResolvidos.push(argumentoResolvido);
        }

        let textoArgumentos = argumentosResolvidos.reduce(
            (atual, proximo) => (atual += proximo + ', '),
            ''
        );
        textoArgumentos = textoArgumentos.slice(0, -2);

        return `${argumentoReferenciaFuncao.simboloFuncao.lexema}(${textoArgumentos})`;
    }

    traduzirConstrutoReferenciaFuncao(
        referenciaFuncao: ReferenciaFuncao,
        argumentos: ConstrutoInterface[]
    ): string {
        const argumentosResolvidos: string[] = [];
        for (const argumento of argumentos) {
            const argumentoResolvido =
                this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            argumentosResolvidos.push(argumentoResolvido);
        }

        let textoArgumentos = argumentosResolvidos.reduce(
            (atual, proximo) => (atual += proximo + ', '),
            ''
        );
        textoArgumentos = textoArgumentos.slice(0, -2);

        return `${referenciaFuncao.simboloFuncao.lexema}(${textoArgumentos})`;
    }

    traduzirConstrutoSeparador(separador: Separador): string {
        return `${separador.conteudo} `;
    }

    traduzirDeclaracaoEscreva(declaracaoEscreva: Escreva): string {
        let resultado = 'trace(';
        for (const argumento of declaracaoEscreva.argumentos) {
            const valor = this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            resultado += valor + ', ';
        }

        resultado = resultado.slice(0, -2);
        resultado += ')';
        return resultado;
    }

    traduzirConstrutoLiteral(literal: Literal): string {
        if (typeof literal.valor === 'string') return `"${literal.valor}"`;
        return String(literal.valor);
    }

    resolveTipoDeclaracaoVarEContante(tipo: string): string {
        switch (tipo) {
            // Caractere (issue #1537).
            case 'caractere':
            case 'texto':
                return ': string';
            case 'inteiro':
                return ': i32';
            case 'longo':
                return ': i64';
            case 'inteiro_curto':
            case 'inteiroCurto':
                return ': i16';
            case 'byte':
                return ': i8';
            case 'numero':
            case 'número':
            case 'real':
                return ': f64';
            case 'real_curto':
            case 'realCurto':
                return ': f32';
            case 'logico':
            case 'lógico':
                return ': bool';
            case 'vazio':
            case 'nada':
                return ': void';
            case 'nulo':
                throw new Error(
                    `Tipo 'nulo' não é válido no AssemblyScript. Use 'Type | null' para tipos anuláveis.`
                );
            case 'inteiro[]':
                return ': i32[]';
            case 'longo[]':
                return ': i64[]';
            case 'real[]':
            case 'numero[]':
            case 'número[]':
                return ': f64[]';
            case 'texto[]':
                return ': string[]';
            case 'logico[]':
            case 'lógico[]':
                return ': bool[]';
            case 'dicionario':
            case 'dicionário':
                return ': Map<string, i32>';
            case 'dupla':
                return ': i32[]';
            case 'trio':
                return ': i32[]';
            case 'quarteto':
                return ': i32[]';
            case 'quinteto':
                return ': i32[]';
            case 'sexteto':
                return ': i32[]';
            case 'septeto':
                return ': i32[]';
            case 'octeto':
                return ': i32[]';
            case 'noneto':
                return ': i32[]';
            case 'deceto':
                return ': i32[]';
            case 'tupla':
                return ': i32[]';
            default:
                throw new Error(
                    `Tipo não reconhecido ou não suportado no AssemblyScript: '${tipo}'. AssemblyScript requer anotações de tipo explícitas.`
                );
        }
    }

    traduzirDeclaracaoVar(declaracaoVar: Var): string {
        let resultado = 'let ';
        resultado += declaracaoVar.simbolo.lexema;
        resultado += this.resolveTipoDeclaracaoVarEContante(declaracaoVar.tipo);
        if (!declaracaoVar?.inicializador) resultado += ';';
        else {
            resultado += ' = ';
            if (this.dicionarioConstrutos.get(declaracaoVar.inicializador.constructor)) {
                resultado += this.dicionarioConstrutos.get(declaracaoVar.inicializador.constructor)(declaracaoVar.inicializador);
            } else {
                resultado += this.dicionarioDeclaracoes.get(declaracaoVar.inicializador.constructor)(declaracaoVar.inicializador);
            }
            resultado += ';';
        }
        return resultado;
    }

    traduzirDeclaracaoConst(declaracaoConst: Const): string {
        let resultado = 'const ';
        resultado += declaracaoConst.simbolo.lexema;
        resultado += this.resolveTipoDeclaracaoVarEContante(declaracaoConst.tipo);
        if (!declaracaoConst?.inicializador) resultado += ';';
        else {
            resultado += ' = ';
            if (this.dicionarioConstrutos.get(declaracaoConst.inicializador.constructor)) {
                resultado += this.dicionarioConstrutos.get(declaracaoConst.inicializador.constructor)(declaracaoConst.inicializador);
            } else {
                resultado += this.dicionarioDeclaracoes.get(declaracaoConst.inicializador.constructor)(declaracaoConst.inicializador);
            }
            resultado += ';';
        }
        return resultado;
    }

    traduzirDeclaracaoTente(declaracaoTente: Tente): string {
        let resultado =
            '/* AVISO: AssemblyScript não suporta try/catch/finally. Este código pode não funcionar como esperado. */\n';
        resultado += 'try {\n';
        this.indentacao += 4;
        resultado += ' '.repeat(this.indentacao);

        for (let condicao of declaracaoTente.caminhoTente) {
            resultado += this.dicionarioDeclaracoes.get(condicao.constructor)(condicao) + '\n';
            resultado += ' '.repeat(this.indentacao);
        }
        resultado += '}';

        if (declaracaoTente.caminhoPegue.length > 0) {
            resultado += '\ncatch {\n';
            resultado += ' '.repeat(this.indentacao);
            for (const bloco of declaracaoTente.caminhoPegue) {
                for (let declaracao of bloco.corpo) {
                    resultado +=
                        this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao) + '\n';
                }
            }

            resultado += ' '.repeat(this.indentacao);
            resultado += '}';
        }
        if (declaracaoTente.caminhoFinalmente !== null) {
            resultado += '\nfinally {\n';
            for (let finalmente of declaracaoTente.caminhoFinalmente) {
                resultado +=
                    this.dicionarioDeclaracoes.get(finalmente.constructor)(finalmente) + '\n';
            }
            resultado += ' '.repeat(this.indentacao);
            resultado += '}';
        }

        return resultado;
    }

    traduzirDeclaracaoVarMultiplo(declaracaoVarMultiplo: VarMultiplo): string {
        const variaveis = declaracaoVarMultiplo.simbolos.map((s) => s.lexema).join(', ');
        let resultado = 'let ';
        resultado += variaveis;
        resultado += this.resolveTipoDeclaracaoVarEContante(declaracaoVarMultiplo.tipo);
        if (!declaracaoVarMultiplo?.inicializador) resultado += ';';
        else {
            resultado += ' = ';
            if (this.dicionarioConstrutos.get(declaracaoVarMultiplo.inicializador.constructor)) {
                resultado += this.dicionarioConstrutos.get(declaracaoVarMultiplo.inicializador.constructor)(declaracaoVarMultiplo.inicializador);
            } else {
                resultado += this.dicionarioDeclaracoes.get(declaracaoVarMultiplo.inicializador.constructor)(declaracaoVarMultiplo.inicializador);
            }
            resultado += ';';
        }
        return resultado;
    }

    traduzirDeclaracaoConstMultiplo(declaracaoConstMultiplo: ConstMultiplo): string {
        const constantes = declaracaoConstMultiplo.simbolos.map((s) => s.lexema).join(', ');
        let resultado = 'const ';
        resultado += constantes;
        resultado += this.resolveTipoDeclaracaoVarEContante(declaracaoConstMultiplo.tipo);
        if (!declaracaoConstMultiplo?.inicializador) resultado += ';';
        else {
            resultado += ' = ';
            if (this.dicionarioConstrutos.get(declaracaoConstMultiplo.inicializador.constructor)) {
                resultado += this.dicionarioConstrutos.get(declaracaoConstMultiplo.inicializador.constructor)(declaracaoConstMultiplo.inicializador);
            } else {
                resultado += this.dicionarioDeclaracoes.get(declaracaoConstMultiplo.inicializador.constructor)(declaracaoConstMultiplo.inicializador);
            }
            resultado += ';';
        }
        return resultado;
    }

    traduzirDeclaracaoEscrevaMesmaLinha(declaracaoEscrevaMesmaLinha: EscrevaMesmaLinha): string {
        let resultado = 'trace(';
        for (const argumento of declaracaoEscrevaMesmaLinha.argumentos) {
            const valor = this.dicionarioConstrutos.get(argumento.constructor)(argumento);
            resultado += valor + ', ';
        }

        resultado = resultado.slice(0, -2);
        resultado += ')';
        return resultado;
    }

    traduzirDeclaracaoTendoComo(declaracaoTendoComo: TendoComo): string {
        // TendoComo is a resource management pattern (like try-with-resources in Java)
        // AssemblyScript doesn't have embutidos support, so we'll just treat it as a scope
        let resultado = `// tendo ${declaracaoTendoComo.simboloVariavel.lexema} como recurso\n`;
        resultado += ' '.repeat(this.indentacao);
        resultado += `let ${declaracaoTendoComo.simboloVariavel.lexema} = `;

        if (this.dicionarioConstrutos.get(declaracaoTendoComo.inicializacaoVariavel.constructor)) {
            resultado += this.dicionarioConstrutos.get(declaracaoTendoComo.inicializacaoVariavel.constructor)(declaracaoTendoComo.inicializacaoVariavel);
        } else {
            resultado += this.dicionarioDeclaracoes.get(declaracaoTendoComo.inicializacaoVariavel.constructor)(declaracaoTendoComo.inicializacaoVariavel);
        }

        resultado += ';\n';
        resultado += ' '.repeat(this.indentacao);
        resultado += this.dicionarioDeclaracoes.get(declaracaoTendoComo.corpo.constructor)(
            declaracaoTendoComo.corpo
        );

        return resultado;
    }

    traduzirDeclaracaoAjuda(declaracaoAjuda: Ajuda): string {
        // Ajuda is a help/documentation statement
        // In AssemblyScript, we'll just comment it out
        return '// ajuda' + '\n';
    }

    traduzirDeclaracaoTextoDocumentacao(declaracaoTextoDoc: TextoDocumentacao): string {
        // TextoDocumentacao is documentation text
        // We'll convert it to a comment
        return `/** ${declaracaoTextoDoc} */\n`;
    }

    logicaComumBlocoEscopo(declaracoes: Declaracao[]): string {
        let resultado = '{\n';
        this.indentacao += 4;

        if (typeof declaracoes[Symbol.iterator] === 'function') {
            for (const declaracaoOuConstruto of declaracoes) {
                resultado += ' '.repeat(this.indentacao);
                const construtor = declaracaoOuConstruto.constructor;
                if (this.dicionarioConstrutos.has(construtor)) {
                    resultado += this.dicionarioConstrutos.get(construtor)(declaracaoOuConstruto);
                } else {
                    resultado += this.dicionarioDeclaracoes.get(construtor)(declaracaoOuConstruto);
                }

                resultado += '\n';
            }
        }

        this.indentacao -= 4;
        resultado += ' '.repeat(this.indentacao) + '}\n';
        return resultado;
    }

    logicaTraducaoMetodoClasse(metodoClasse: FuncaoDeclaracao): string {
        this.indentacao += 4;
        let resultado = ' '.repeat(this.indentacao);
        resultado +=
            metodoClasse.simbolo.lexema === 'construtor'
                ? 'constructor('
                : metodoClasse.simbolo.lexema + '(';

        for (let parametro of metodoClasse.funcao.parametros) {
            resultado += parametro.nome.lexema + ', ';
        }
        if (metodoClasse.funcao.parametros.length > 0) {
            resultado = resultado.slice(0, -2);
        }

        resultado += ') ';
        resultado += this.logicaComumBlocoEscopo(metodoClasse.funcao.corpo);
        resultado += ' '.repeat(this.indentacao) + '\n';

        this.indentacao -= 4;
        return resultado;
    }

    traduzirDeclaracaoClasse(declaracaoClasse: Classe): string {
        let resultado = 'export class ';

        if (declaracaoClasse.superClasse)
            resultado += `${declaracaoClasse.simbolo.lexema} extends ${declaracaoClasse.superClasse.simbolo.lexema} {\n`;
        else resultado += declaracaoClasse.simbolo.lexema + ' {\n';

        for (let metodo of declaracaoClasse.metodos) {
            resultado += this.logicaTraducaoMetodoClasse(metodo);
        }

        resultado += '}';
        return resultado;
    }

    traduzirDeclaracaoSe(declaracaoSe: Se): string {
        let resultado = 'if (';

        const condicao = this.dicionarioConstrutos.get(declaracaoSe.condicao.constructor)(
            declaracaoSe.condicao
        );

        resultado += condicao;

        resultado += ')';
        resultado += this.dicionarioDeclaracoes.get(declaracaoSe.caminhoEntao.constructor)(
            declaracaoSe.caminhoEntao
        );

        if (declaracaoSe.caminhoSenao != null) {
            // Se o caminho senão for outro `Se`, a tradução recursiva produz `else if (...)`.
            resultado += ' '.repeat(this.indentacao);
            resultado += 'else ';
            resultado += this.dicionarioDeclaracoes.get(declaracaoSe.caminhoSenao.constructor)(
                declaracaoSe.caminhoSenao
            );
        }

        return resultado;
    }

    traduzirDeclaracaoRetorna(declaracaoRetorna: Retorna): string {
        let resultado = 'return ';
        const construtor = declaracaoRetorna.valor.constructor;
        return (resultado += this.dicionarioConstrutos.get(construtor)(declaracaoRetorna?.valor));
    }

    traduzirDeclaracaoParaCada(declaracaoParaCada: ParaCada): string {
        // AssemblyScript não suporta for...of. Convertendo para loop baseado em índice.
        if (declaracaoParaCada.variavelIteracao.constructor !== Variavel) {
            throw new Error(
                'Desestruturação em paraCada não é suportada no AssemblyScript. Use uma variável simples.'
            );
        }

        const nomeVariavel = (declaracaoParaCada.variavelIteracao as any).simbolo.lexema;
        const nomeVetor = `__arr_${nomeVariavel}`;
        let resultado = `const ${nomeVetor} = `;
        resultado +=
            this.dicionarioConstrutos.get(declaracaoParaCada.vetorOuDicionario.constructor)(
                declaracaoParaCada.vetorOuDicionario
            ) + ';';
        resultado += '\n';
        resultado += ' '.repeat(this.indentacao);
        resultado += `for (let __i_${nomeVariavel} = 0; __i_${nomeVariavel} < ${nomeVetor}.length; __i_${nomeVariavel}++) `;

        // Injeta a atribuição da variável de iteração no início do corpo do bloco
        const corpoBloco = declaracaoParaCada.corpo as Bloco;
        const declaracoesCorpo = corpoBloco.declaracoes || [];
        let resultadoCorpo = '{\n';
        this.indentacao += 4;
        resultadoCorpo +=
            ' '.repeat(this.indentacao) +
            `const ${nomeVariavel} = ${nomeVetor}[__i_${nomeVariavel}];\n`;
        for (const declaracaoOuConstruto of declaracoesCorpo) {
            resultadoCorpo += ' '.repeat(this.indentacao);
            const construtor = declaracaoOuConstruto.constructor;
            if (this.dicionarioConstrutos.has(construtor)) {
                resultadoCorpo += this.dicionarioConstrutos.get(construtor)(declaracaoOuConstruto);
            } else {
                resultadoCorpo += this.dicionarioDeclaracoes.get(construtor)(declaracaoOuConstruto);
            }
            resultadoCorpo += '\n';
        }
        this.indentacao -= 4;
        resultadoCorpo += ' '.repeat(this.indentacao) + '}\n';
        resultado += resultadoCorpo;

        return resultado;
    }

    traduzirDeclaracaoPara(declaracaoPara: Para): string {
        let resultado = 'for (';
        if (Array.isArray(declaracaoPara.inicializador)) {
            resultado +=
                this.dicionarioDeclaracoes.get(declaracaoPara.inicializador[0].constructor)(
                    declaracaoPara.inicializador[0]
                ) + ' ';
        } else {
            resultado +=
                this.dicionarioDeclaracoes.get(declaracaoPara.inicializador.constructor)(
                    declaracaoPara.inicializador
                ) + ' ';
        }

        resultado += !resultado.includes(';') ? ';' : '';

        resultado +=
            this.dicionarioConstrutos.get(declaracaoPara.condicao.constructor)(
                declaracaoPara.condicao
            ) + '; ';
        resultado +=
            this.dicionarioConstrutos.get(declaracaoPara.incrementar.constructor)(
                declaracaoPara.incrementar
            ) + ') ';

        resultado += this.dicionarioDeclaracoes.get(declaracaoPara.corpo.constructor)(
            declaracaoPara.corpo
        );
        return resultado;
    }

    traduzirDeclaracaoImportar(declaracaoImportar: Importar) {
        return `'importar() não é suportado por este padrão de JavaScript'`;
    }

    traduzirDeclaracaoLeia(declaracaoLeia: Leia) {
        return `'leia() não é suportado por este padrão de JavaScript.'`;
    }

    traduzirDeclaracaoFuncao(declaracaoFuncao: FuncaoDeclaracao): string {
        let resultado = 'function ';
        resultado += declaracaoFuncao.simbolo.lexema + '(';

        // Adiciona parâmetros com tipos
        for (const parametro of declaracaoFuncao.funcao.parametros) {
            resultado += parametro.nome.lexema;

            // Adiciona tipo do parâmetro se disponível
            if (parametro.tipoDado) {
                try {
                    resultado += this.resolveTipoDeclaracaoVarEContante(parametro.tipoDado);
                } catch (e) {
                    // Se não conseguir resolver o tipo, lança erro mais específico
                    throw new Error(
                        `Parâmetro '${parametro.nome.lexema}' da função '${declaracaoFuncao.simbolo.lexema}' tem tipo não suportado: '${parametro.tipoDado}'`
                    );
                }
            } else {
                // AssemblyScript requer tipos explícitos em todos os parâmetros
                throw new Error(
                    `Parâmetro '${parametro.nome.lexema}' da função '${declaracaoFuncao.simbolo.lexema}' não tem tipo definido. AssemblyScript requer tipos explícitos.`
                );
            }

            resultado += ', ';
        }

        if (declaracaoFuncao.funcao.parametros.length > 0) {
            resultado = resultado.slice(0, -2);
        }

        resultado += ')';

        // Adiciona tipo de retorno
        const tipoRetorno = this.inferirTipoRetornoFuncao(declaracaoFuncao.funcao);
        resultado += tipoRetorno;

        resultado += ' ';

        resultado += this.logicaComumBlocoEscopo(declaracaoFuncao.funcao.corpo);
        return resultado;
    }

    inferirTipoRetornoFuncao(funcao: FuncaoConstruto): string {
        // Se a função tem tipo de retorno explícito, usa ele
        if (funcao.tipo && funcao.tipo !== 'qualquer') {
            try {
                return this.resolveTipoDeclaracaoVarEContante(funcao.tipo);
            } catch (e) {
                // Se não conseguir resolver, retorna void por padrão
                return ': void';
            }
        }

        // Procura por declarações de retorno no corpo e infere tipo a partir delas
        const tipoInferido = this.inferirTipoDeRetorno(funcao.corpo);
        if (tipoInferido) {
            try {
                return this.resolveTipoDeclaracaoVarEContante(tipoInferido);
            } catch (e) {
                return ': void';
            }
        }

        return ': void';
    }

    inferirTipoDeRetorno(corpo: Declaracao[]): string | null {
        if (!corpo) return null;

        for (const declaracao of corpo) {
            if (declaracao instanceof Retorna) {
                const retorna = declaracao as any;
                if (retorna.tipo && retorna.tipo !== 'vazio') {
                    return retorna.tipo;
                }
            }
            // Verifica recursivamente em blocos aninhados
            if ((declaracao as any).corpo) {
                const corpoInterno = (declaracao as any).corpo;
                if (Array.isArray(corpoInterno)) {
                    const tipo = this.inferirTipoDeRetorno(corpoInterno);
                    if (tipo) return tipo;
                } else if (corpoInterno.declaracoes) {
                    const tipo = this.inferirTipoDeRetorno(corpoInterno.declaracoes);
                    if (tipo) return tipo;
                }
            }
        }

        return null;
    }

    traduzirDeclaracaoFalhar(falhar: Falhar) {
        return `abort('${falhar.explicacao.valor}')`;
    }

    traduzirDeclaracaoFazer(declaracaoFazer: Fazer): string {
        let resultado = 'do ';
        resultado += this.dicionarioDeclaracoes.get(declaracaoFazer.caminhoFazer.constructor)(
            declaracaoFazer.caminhoFazer
        );
        resultado +=
            'while (' +
            this.dicionarioConstrutos.get(declaracaoFazer.condicaoEnquanto.constructor)(
                declaracaoFazer.condicaoEnquanto
            ) +
            ') ';
        return resultado;
    }

    traduzirDeclaracaoExpressao(declaracaoExpressao: Expressao): string {
        return this.dicionarioConstrutos.get(declaracaoExpressao.expressao.constructor)(
            declaracaoExpressao.expressao
        );
    }

    logicaComumCaminhosEscolha(caminho: CaminhoEscolha): string {
        let resultado = '';
        this.indentacao += 4;
        resultado += ' '.repeat(this.indentacao);

        for (let condicao of caminho.condicoes || []) {
            resultado +=
                'case ' + this.dicionarioConstrutos.get(condicao.constructor)(condicao) + ':\n';
            resultado += ' '.repeat(this.indentacao);
        }

        for (let declaracao of caminho.declaracoes) {
            resultado += ' '.repeat(this.indentacao + 4);
            switch (declaracao.constructor) {
                case Retorna:
                    const declaracaoRetorna = declaracao as Retorna;
                    resultado +=
                        'return ' +
                        this.dicionarioConstrutos.get(declaracaoRetorna.valor.constructor)(
                            declaracaoRetorna.valor
                        );
                    break;
                default:
                    resultado +=
                        this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao) + '\n';
                    break;
            }

            resultado += ' '.repeat(this.indentacao + 4);
            resultado += 'break' + '\n';
        }

        this.indentacao -= 4;
        return resultado;
    }

    traduzirDeclaracaoEscolha(declaracaoEscolha: Escolha): string {
        let resultado = 'switch (';
        resultado +=
            this.dicionarioConstrutos.get(declaracaoEscolha.identificadorOuLiteral.constructor)(
                declaracaoEscolha.identificadorOuLiteral
            ) + ') {\n';

        for (let caminho of declaracaoEscolha.caminhos) {
            resultado += this.logicaComumCaminhosEscolha(caminho);
        }

        if (declaracaoEscolha.caminhoPadrao) {
            resultado += ' '.repeat(4);
            resultado += 'default:\n';
            resultado += this.logicaComumCaminhosEscolha(declaracaoEscolha.caminhoPadrao);
        }

        resultado += '}\n';
        return resultado;
    }

    traduzirDeclaracaoEnquanto(declaracaoEnquanto: Enquanto): string {
        let resultado = 'while (';
        resultado +=
            this.dicionarioConstrutos.get(declaracaoEnquanto.condicao.constructor)(
                declaracaoEnquanto.condicao
            ) + ') ';
        resultado += this.dicionarioDeclaracoes.get(declaracaoEnquanto.corpo.constructor)(
            declaracaoEnquanto.corpo
        );
        return resultado;
    }

    traduzirDeclaracaoBloco(declaracaoBloco: Bloco): string {
        return this.logicaComumBlocoEscopo(declaracaoBloco.declaracoes);
    }

    traduzirConstrutoVetor(vetor: Vetor): string {
        if (!vetor.valores.length) {
            return '[]';
        }

        let resultado = '[';

        for (let valor of vetor.valores) {
            resultado += `${this.dicionarioConstrutos.get(valor.constructor)(valor)}`;
        }

        resultado += ']';

        return resultado;
    }

    traduzirConstrutoDicionario(dicionario: Dicionario): string {
        // AssemblyScript Maps são inicializados via construtor
        // Map<K, V>() requer: new Map<string, ValueType>()
        if (!dicionario.chaves.length) {
            return 'new Map<string, i32>()';
        }

        // AssemblyScript não suporta literal syntax para Map, precisa usar constructor
        // Gerar algo como: { let m = new Map<string, i32>(); m.set("key", value); ... return m; }
        let resultado = '(() => { let m = new Map<string, i32>(); ';

        for (let i = 0; i < dicionario.chaves.length; i++) {
            const chave = dicionario.chaves[i];
            const valor = dicionario.valores[i];

            // A chave pode ser um Construto (como Literal) ou um valor simples
            let chaveStr: string;
            if (typeof chave === 'string') {
                chaveStr = `"${chave}"`;
            } else if (
                chave &&
                chave.constructor &&
                this.dicionarioConstrutos.get(chave.constructor)
            ) {
                // Se for um Construto, traduzi-lo
                chaveStr = this.dicionarioConstrutos.get(chave.constructor)(chave);
            } else {
                // Fallback: converter para string
                chaveStr = `"${String(chave)}"`;
            }

            resultado += `m.set(${chaveStr}, ${this.dicionarioConstrutos.get(valor.constructor)(valor)}); `;
        }

        resultado += 'return m; })()';
        return resultado;
    }

    traduzirConstrutoDupla(dupla: Dupla): string {
        const primeiro = this.dicionarioConstrutos.get(dupla.primeiro.constructor)(dupla.primeiro);
        const segundo = this.dicionarioConstrutos.get(dupla.segundo.constructor)(dupla.segundo);
        return `[${primeiro}, ${segundo}]`;
    }

    traduzirConstrutoTrio(trio: Trio): string {
        const primeiro = this.dicionarioConstrutos.get(trio.primeiro.constructor)(trio.primeiro);
        const segundo = this.dicionarioConstrutos.get(trio.segundo.constructor)(trio.segundo);
        const terceiro = this.dicionarioConstrutos.get(trio.terceiro.constructor)(trio.terceiro);
        return `[${primeiro}, ${segundo}, ${terceiro}]`;
    }

    traduzirConstrutoQuarteto(quarteto: Quarteto): string {
        const primeiro = this.dicionarioConstrutos.get(quarteto.primeiro.constructor)(
            quarteto.primeiro
        );
        const segundo = this.dicionarioConstrutos.get(quarteto.segundo.constructor)(
            quarteto.segundo
        );
        const terceiro = this.dicionarioConstrutos.get(quarteto.terceiro.constructor)(
            quarteto.terceiro
        );
        const quarto = this.dicionarioConstrutos.get(quarteto.quarto.constructor)(quarteto.quarto);
        return `[${primeiro}, ${segundo}, ${terceiro}, ${quarto}]`;
    }

    traduzirConstrutoQuinteto(quinteto: Quinteto): string {
        const primeiro = this.dicionarioConstrutos.get(quinteto.primeiro.constructor)(
            quinteto.primeiro
        );
        const segundo = this.dicionarioConstrutos.get(quinteto.segundo.constructor)(
            quinteto.segundo
        );
        const terceiro = this.dicionarioConstrutos.get(quinteto.terceiro.constructor)(
            quinteto.terceiro
        );
        const quarto = this.dicionarioConstrutos.get(quinteto.quarto.constructor)(quinteto.quarto);
        const quinto = this.dicionarioConstrutos.get(quinteto.quinto.constructor)(quinteto.quinto);
        return `[${primeiro}, ${segundo}, ${terceiro}, ${quarto}, ${quinto}]`;
    }

    traduzirConstrutoSexteto(sexteto: Sexteto): string {
        const primeiro = this.dicionarioConstrutos.get(sexteto.primeiro.constructor)(
            sexteto.primeiro
        );
        const segundo = this.dicionarioConstrutos.get(sexteto.segundo.constructor)(
            sexteto.segundo
        );
        const terceiro = this.dicionarioConstrutos.get(sexteto.terceiro.constructor)(
            sexteto.terceiro
        );
        const quarto = this.dicionarioConstrutos.get(sexteto.quarto.constructor)(sexteto.quarto);
        const quinto = this.dicionarioConstrutos.get(sexteto.quinto.constructor)(sexteto.quinto);
        const sexto = this.dicionarioConstrutos.get(sexteto.sexto.constructor)(sexteto.sexto);
        return `[${primeiro}, ${segundo}, ${terceiro}, ${quarto}, ${quinto}, ${sexto}]`;
    }

    traduzirConstrutoSepteto(septeto: Septeto): string {
        const primeiro = this.dicionarioConstrutos.get(septeto.primeiro.constructor)(
            septeto.primeiro
        );
        const segundo = this.dicionarioConstrutos.get(septeto.segundo.constructor)(
            septeto.segundo
        );
        const terceiro = this.dicionarioConstrutos.get(septeto.terceiro.constructor)(
            septeto.terceiro
        );
        const quarto = this.dicionarioConstrutos.get(septeto.quarto.constructor)(septeto.quarto);
        const quinto = this.dicionarioConstrutos.get(septeto.quinto.constructor)(septeto.quinto);
        const sexto = this.dicionarioConstrutos.get(septeto.sexto.constructor)(septeto.sexto);
        const setimo = this.dicionarioConstrutos.get(septeto.setimo.constructor)(septeto.setimo);
        return `[${primeiro}, ${segundo}, ${terceiro}, ${quarto}, ${quinto}, ${sexto}, ${setimo}]`;
    }

    traduzirConstrutoOcteto(octeto: Octeto): string {
        const primeiro = this.dicionarioConstrutos.get(octeto.primeiro.constructor)(
            octeto.primeiro
        );
        const segundo = this.dicionarioConstrutos.get(octeto.segundo.constructor)(octeto.segundo);
        const terceiro = this.dicionarioConstrutos.get(octeto.terceiro.constructor)(
            octeto.terceiro
        );
        const quarto = this.dicionarioConstrutos.get(octeto.quarto.constructor)(octeto.quarto);
        const quinto = this.dicionarioConstrutos.get(octeto.quinto.constructor)(octeto.quinto);
        const sexto = this.dicionarioConstrutos.get(octeto.sexto.constructor)(octeto.sexto);
        const setimo = this.dicionarioConstrutos.get(octeto.setimo.constructor)(octeto.setimo);
        const oitavo = this.dicionarioConstrutos.get(octeto.oitavo.constructor)(octeto.oitavo);
        return `[${primeiro}, ${segundo}, ${terceiro}, ${quarto}, ${quinto}, ${sexto}, ${setimo}, ${oitavo}]`;
    }

    traduzirConstrutoNoneto(noneto: Noneto): string {
        const primeiro = this.dicionarioConstrutos.get(noneto.primeiro.constructor)(
            noneto.primeiro
        );
        const segundo = this.dicionarioConstrutos.get(noneto.segundo.constructor)(noneto.segundo);
        const terceiro = this.dicionarioConstrutos.get(noneto.terceiro.constructor)(
            noneto.terceiro
        );
        const quarto = this.dicionarioConstrutos.get(noneto.quarto.constructor)(noneto.quarto);
        const quinto = this.dicionarioConstrutos.get(noneto.quinto.constructor)(noneto.quinto);
        const sexto = this.dicionarioConstrutos.get(noneto.sexto.constructor)(noneto.sexto);
        const setimo = this.dicionarioConstrutos.get(noneto.setimo.constructor)(noneto.setimo);
        const oitavo = this.dicionarioConstrutos.get(noneto.oitavo.constructor)(noneto.oitavo);
        const nono = this.dicionarioConstrutos.get(noneto.nono.constructor)(noneto.nono);
        return `[${primeiro}, ${segundo}, ${terceiro}, ${quarto}, ${quinto}, ${sexto}, ${setimo}, ${oitavo}, ${nono}]`;
    }

    traduzirConstrutoDeceto(deceto: Deceto): string {
        const primeiro = this.dicionarioConstrutos.get(deceto.primeiro.constructor)(
            deceto.primeiro
        );
        const segundo = this.dicionarioConstrutos.get(deceto.segundo.constructor)(deceto.segundo);
        const terceiro = this.dicionarioConstrutos.get(deceto.terceiro.constructor)(
            deceto.terceiro
        );
        const quarto = this.dicionarioConstrutos.get(deceto.quarto.constructor)(deceto.quarto);
        const quinto = this.dicionarioConstrutos.get(deceto.quinto.constructor)(deceto.quinto);
        const sexto = this.dicionarioConstrutos.get(deceto.sexto.constructor)(deceto.sexto);
        const setimo = this.dicionarioConstrutos.get(deceto.setimo.constructor)(deceto.setimo);
        const oitavo = this.dicionarioConstrutos.get(deceto.oitavo.constructor)(deceto.oitavo);
        const nono = this.dicionarioConstrutos.get(deceto.nono.constructor)(deceto.nono);
        const decimo = this.dicionarioConstrutos.get(deceto.decimo.constructor)(deceto.decimo);
        return `[${primeiro}, ${segundo}, ${terceiro}, ${quarto}, ${quinto}, ${sexto}, ${setimo}, ${oitavo}, ${nono}, ${decimo}]`;
    }

    traduzirConstrutoTuplaN(tuplaN: TuplaN): string {
        const elementos = tuplaN.elementos.map((elemento) =>
            this.dicionarioConstrutos.get(elemento.constructor)(elemento)
        );
        return `[${elementos.join(', ')}]`;
    }

    traduzirConstrutoSeTernario(seTernario: SeTernario): string {
        const condicao = this.dicionarioConstrutos.get(seTernario.condicao.constructor)(
            seTernario.condicao
        );
        const expressaoSe = this.dicionarioConstrutos.get(seTernario.expressaoSe.constructor)(
            seTernario.expressaoSe
        );
        const expressaoSenao = this.dicionarioConstrutos.get(seTernario.expressaoSenao.constructor)(seTernario.expressaoSenao);
        return `${condicao} ? ${expressaoSe} : ${expressaoSenao}`;
    }

    traduzirConstrutoElvis(elvis: Elvis): string {
        const esquerda = this.dicionarioConstrutos.get(elvis.esquerda.constructor)(elvis.esquerda);
        const direita = this.dicionarioConstrutos.get(elvis.direita.constructor)(elvis.direita);
        // Elvis operator (?:) is equivalent to || in JavaScript for null-coalescing
        return `${esquerda} || ${direita}`;
    }

    traduzirConstrutoAcessoPropriedade(acessoPropriedade: AcessoPropriedade): string {
        const objeto = this.dicionarioConstrutos.get(acessoPropriedade.objeto.constructor)(
            acessoPropriedade.objeto
        );
        return `${objeto}.${acessoPropriedade.nomePropriedade}`;
    }

    traduzirConstrutoExpressaoRegular(expressaoRegular: ExpressaoRegular): string {
        // AssemblyScript doesn't have native regex support like JavaScript
        // Return the pattern as a string for now
        const valor = expressaoRegular.valor;
        if (typeof valor === 'string') {
            return `"${valor}"`;
        }
        return String(valor);
    }

    traduzirConstrutoVariavel(variavel: Variavel): string {
        return variavel.simbolo.lexema;
    }

    traduzirConstrutoUnario(unario: Unario): string {
        let resultado = '';
        if (
            [tiposDeSimbolos.INCREMENTAR, tiposDeSimbolos.DECREMENTAR].includes(
                unario.operador.tipo
            )
        ) {
            resultado += unario.operando.valor ?? (unario.operando as any).simbolo.lexema;
            resultado += unario.operador.tipo === tiposDeSimbolos.INCREMENTAR ? '++' : '--';
        } else {
            resultado += this.traduzirSimboloOperador(unario.operador);
            resultado += unario.operando.valor ?? (unario.operando as any).simbolo.lexema;
        }
        return resultado;
    }

    traduzirConstrutoTipoDe(tipoDe: TipoDe): string {
        throw new Error(
            'O operador typeof não é suportado no AssemblyScript. Use verificações de tipo em tempo de compilação como instanceof ou is<T>() em vez disso.'
        );
    }

    traduzirConstrutoLogico(logico: Logico): string {
        let esquerda = this.dicionarioConstrutos.get(logico.esquerda.constructor)(logico.esquerda);
        let operador = this.traduzirSimboloOperador(logico.operador);
        let direita = this.dicionarioConstrutos.get(logico.direita.constructor)(logico.direita);

        return `${esquerda} ${operador} ${direita}`;
    }

    traduzirFuncaoConstruto(funcaoConstruto: FuncaoConstruto): string {
        let resultado = 'function(';
        for (const parametro of funcaoConstruto.parametros) {
            const tipoParametro = this.resolveTipoDeclaracaoVarEContante(parametro.tipoDado);
            resultado += `${parametro.nome.lexema}${tipoParametro}, `;
        }

        if (funcaoConstruto.parametros.length > 0) {
            resultado = resultado.slice(0, -2);
        }

        resultado += ') ';

        resultado += this.logicaComumBlocoEscopo(funcaoConstruto.corpo);
        return resultado;
    }

    traduzirConstrutoDefinirValor(definirValor: DefinirValor): string {
        const objeto =
            definirValor.objeto instanceof Isto
                ? 'this'
                : this.dicionarioConstrutos.get(definirValor.objeto.constructor)(definirValor.objeto);
        const valor = this.dicionarioConstrutos.get(definirValor.valor.constructor)(definirValor.valor);
        return `${objeto}.${definirValor.nome.lexema} = ${valor}`;
    }

    traduzirConstrutoChamada(chamada: Chamada): string {
        let resultado = '';

        // Check if this is a native library function call
        if (chamada.entidadeChamada instanceof Variavel) {
            const nomeVariavel = (chamada.entidadeChamada as Variavel).simbolo.lexema;
            const argumentosTexto = chamada.argumentos.map((arg) =>
                this.dicionarioConstrutos.get(arg.constructor)(arg)
            );

            const funcaoNativa = this.traduzirFuncaoNativaGlobal(nomeVariavel, argumentosTexto);
            if (funcaoNativa) {
                return funcaoNativa;
            }
        }

        const retorno = `${this.dicionarioConstrutos.get(chamada.entidadeChamada.constructor)(
            chamada.entidadeChamada,
            chamada.argumentos
        )}`;

        const instanciaClasse = this.declaracoesDeClasses.some(
            (declaracao) => declaracao?.simbolo?.lexema === retorno
        );
        if (instanciaClasse) {
            const classe = this.declaracoesDeClasses.find(
                (declaracao) => declaracao?.simbolo?.lexema === retorno
            );
            if (classe.simbolo.lexema === retorno) resultado += `new ${retorno}`;
        } else {
            resultado += retorno;
        }
        resultado += '(';
        for (let parametro of chamada.argumentos) {
            resultado += this.dicionarioConstrutos.get(parametro.constructor)(parametro) + ', ';
        }
        if (chamada.argumentos.length > 0) {
            resultado = resultado.slice(0, -2);
        }
        resultado += ')';
        return resultado;
    }

    traduzirConstrutoComentario(comentario: Comentario): string {
        let resultado = '';
        if (comentario.multilinha) {
            resultado += `/*`;
            for (let linhaComentario of comentario.conteudo as string[]) {
                resultado += `${linhaComentario}\n`;
            }
            resultado += `*/`;
        } else {
            resultado += `// ${comentario.conteudo as string}`;
        }

        return resultado;
    }

    /** Resto com o sinal do divisor. Entre literais (nunca negativos), o `%` já serve. */
    protected traduzirResto(esquerda: string, direita: string, entreLiterais: boolean): string {
        if (entreLiterais) return `${esquerda} % ${direita}`;
        this.usaFuncaoResto = true;
        return `restoDelegua(${esquerda}, ${direita})`;
    }

    protected traduzirDivisaoInteira(esquerda: string, direita: string): string {
        this.usaFuncaoDivisaoInteira = true;
        return `divisaoInteiraDelegua(${esquerda}, ${direita})`;
    }

    traduzirConstrutoBinario(binario: Binario): string {
        // Tratamento especial para exponenciação no AssemblyScript
        if (binario.operador.tipo === tiposDeSimbolos.EXPONENCIACAO) {
            const esquerda = this.dicionarioConstrutos.get(binario.esquerda.constructor)(
                binario.esquerda
            );
            const direita = this.dicionarioConstrutos.get(binario.direita.constructor)(
                binario.direita
            );
            return `Math.pow(${esquerda}, ${direita})`;
        }

        const traduzirLado = (lado: ConstrutoInterface): string => {
            const traducao = this.dicionarioConstrutos.get(lado.constructor)(lado);
            return lado instanceof Agrupamento ? `(${traducao})` : traducao;
        };
        const esquerda = traduzirLado(binario.esquerda);
        const direita = traduzirLado(binario.direita);

        switch (binario.operador.tipo) {
            case tiposDeSimbolos.DIVISAO_INTEIRA:
                return this.traduzirDivisaoInteira(esquerda, direita);
            case tiposDeSimbolos.MODULO:
                return this.traduzirResto(
                    esquerda,
                    direita,
                    binario.esquerda instanceof Literal && binario.direita instanceof Literal
                );
            default:
                return `${esquerda} ${this.traduzirSimboloOperador(binario.operador)} ${direita}`;
        }
    }

    /**
     * Atribuição múltipla: AssemblyScript não tem desestruturação, então os
     * valores são guardados em constantes temporárias antes das atribuições,
     * preservando a semântica simultânea de Delégua (`a, b = b, a` troca os valores).
     */
    traduzirConstrutoAtribuicaoMultipla(atribuicao: AtribuicaoMultipla): string {
        const partes: string[] = [];
        atribuicao.valores.forEach((valor, indice) => {
            partes.push(`const __atribuicaoMultipla${indice} = ${this.dicionarioConstrutos.get(valor.constructor)(valor)};`);
        });
        atribuicao.alvos.forEach((alvo, indice) => {
            partes.push(`${this.dicionarioConstrutos.get(alvo.constructor)(alvo)} = __atribuicaoMultipla${indice};`);
        });
        return `{ ${partes.join(' ')} }`;
    }

    traduzirConstrutoAtribuir(atribuir: Atribuir): string {
        // Atribuição composta: o valor é um `Binario` cujo lado esquerdo é o alvo completo,
        // inclusive com o índice, se houver.
        if (atribuir.simboloOperador && atribuir.valor.constructor === Binario) {
            const binario = atribuir.valor as Binario;
            const alvo = this.dicionarioConstrutos.get(binario.esquerda.constructor)(
                binario.esquerda
            );
            const direita = this.dicionarioConstrutos.get(binario.direita.constructor)(
                binario.direita
            );

            switch (atribuir.simboloOperador.tipo) {
                case tiposDeSimbolos.MODULO_IGUAL:
                    return `${alvo} = ${this.traduzirResto(alvo, direita, false)}`;
                case tiposDeSimbolos.DIVISAO_INTEIRA_IGUAL:
                    return `${alvo} = ${this.traduzirDivisaoInteira(alvo, direita)}`;
                default:
                    return `${alvo} ${atribuir.simboloOperador.lexema} ${direita}`;
            }
        }

        let resultado = this.dicionarioConstrutos.get(atribuir.alvo.constructor)(atribuir.alvo);
        resultado +=
            ' = ' + this.dicionarioConstrutos.get(atribuir.valor.constructor)(atribuir.valor);
        return resultado;
    }

    traduzirConstrutoAtribuicaoPorIndice(AtribuicaoPorIndice: AtribuicaoPorIndice): string {
        let resultado = '';

        // Traduz o objeto (array ou coleção)
        if (AtribuicaoPorIndice.objeto instanceof Variavel) {
            resultado += (AtribuicaoPorIndice.objeto as Variavel).simbolo.lexema;
        } else {
            resultado += this.dicionarioConstrutos.get(AtribuicaoPorIndice.objeto.constructor)(
                AtribuicaoPorIndice.objeto
            );
        }

        // Adiciona o índice
        resultado += '[';
        resultado +=
            this.dicionarioConstrutos.get(AtribuicaoPorIndice.indice.constructor)(
                AtribuicaoPorIndice.indice
            ) + ']';
        resultado += ' = ';

        // Traduz o valor a ser atribuído
        if (AtribuicaoPorIndice.valor instanceof Variavel) {
            resultado += (AtribuicaoPorIndice.valor as Variavel).simbolo.lexema;
        } else {
            resultado += this.dicionarioConstrutos.get(AtribuicaoPorIndice.valor.constructor)(
                AtribuicaoPorIndice.valor
            );
        }

        return resultado;
    }

    traduzirConstrutoAcessoMetodo(acessoMetodo: AcessoMetodo): string {
        const nomeMetodo = acessoMetodo.nomeMetodo;
        if (acessoMetodo.objeto instanceof Variavel) {
            let objetoVariavel = acessoMetodo.objeto as Variavel;
            return `${objetoVariavel.simbolo.lexema}.${this.traduzirFuncoesNativas(nomeMetodo)}`;
        }
        return `this.${nomeMetodo}`;
    }

    traduzirConstrutoAcessoMetodoOuPropriedade(
        acessoMetodoOuPropriedade: AcessoMetodoOuPropriedade
    ): string {
        const nomeMetodo = acessoMetodoOuPropriedade.simbolo?.lexema;
        if (acessoMetodoOuPropriedade.objeto instanceof Variavel) {
            let objetoVariavel = acessoMetodoOuPropriedade.objeto as Variavel;
            return `${objetoVariavel.simbolo.lexema}.${this.traduzirFuncoesNativas(nomeMetodo)}`;
        }
        return `this.${nomeMetodo}`;
    }

    traduzirConstrutoAcessoIndiceVariavel(acessoIndiceVariavel: AcessoIndiceVariavel): string {
        let resultado = '';

        resultado += this.dicionarioConstrutos.get(acessoIndiceVariavel.entidadeChamada.constructor)(acessoIndiceVariavel.entidadeChamada);
        resultado += `[${this.dicionarioConstrutos.get(acessoIndiceVariavel.indice.constructor)(
            acessoIndiceVariavel.indice
        )}]`;

        return resultado;
    }

    traduzirConstrutoAgrupamento(agrupamento: Agrupamento): string {
        return this.dicionarioConstrutos.get(agrupamento.constructor)(
            agrupamento.expressao || agrupamento
        );
    }

    dicionarioConstrutos = new Map<unknown, (...argumentos: any[]) => any>([
        [AcessoIndiceVariavel, this.traduzirConstrutoAcessoIndiceVariavel.bind(this)],
        [AcessoMetodo, this.traduzirConstrutoAcessoMetodo.bind(this)],
        [AcessoMetodoOuPropriedade, this.traduzirConstrutoAcessoMetodoOuPropriedade.bind(this)],
        [AcessoPropriedade, this.traduzirConstrutoAcessoPropriedade.bind(this)],
        [Agrupamento, this.traduzirConstrutoAgrupamento.bind(this)],
        [ArgumentoReferenciaFuncao, this.traduzirConstrutoArgumentoReferenciaFuncao.bind(this)],
        [AtribuicaoPorIndice, this.traduzirConstrutoAtribuicaoPorIndice.bind(this)],
        [AtribuicaoMultipla, this.traduzirConstrutoAtribuicaoMultipla.bind(this)],
        [Atribuir, this.traduzirConstrutoAtribuir.bind(this)],
        [Binario, this.traduzirConstrutoBinario.bind(this)],
        [Chamada, this.traduzirConstrutoChamada.bind(this)],
        [ComentarioComoConstruto, this.traduzirConstrutoComentario.bind(this)],
        [Deceto, this.traduzirConstrutoDeceto.bind(this)],
        [DefinirValor, this.traduzirConstrutoDefinirValor.bind(this)],
        [Dicionario, this.traduzirConstrutoDicionario.bind(this)],
        [Dupla, this.traduzirConstrutoDupla.bind(this)],
        [Elvis, this.traduzirConstrutoElvis.bind(this)],
        [ExpressaoRegular, this.traduzirConstrutoExpressaoRegular.bind(this)],
        [FuncaoConstruto, this.traduzirFuncaoConstruto.bind(this)],
        [Isto, () => 'this'],
        [Literal, this.traduzirConstrutoLiteral.bind(this)],
        [Logico, this.traduzirConstrutoLogico.bind(this)],
        [Noneto, this.traduzirConstrutoNoneto.bind(this)],
        [Octeto, this.traduzirConstrutoOcteto.bind(this)],
        [Quarteto, this.traduzirConstrutoQuarteto.bind(this)],
        [Quinteto, this.traduzirConstrutoQuinteto.bind(this)],
        [ReferenciaFuncao, this.traduzirConstrutoReferenciaFuncao.bind(this)],
        [Separador, this.traduzirConstrutoSeparador.bind(this)],
        [SeTernario, this.traduzirConstrutoSeTernario.bind(this)],
        [Sexteto, this.traduzirConstrutoSexteto.bind(this)],
        [Septeto, this.traduzirConstrutoSepteto.bind(this)],
        [TipoDe, this.traduzirConstrutoTipoDe.bind(this)],
        [Trio, this.traduzirConstrutoTrio.bind(this)],
        [TuplaN, this.traduzirConstrutoTuplaN.bind(this)],
        [Unario, this.traduzirConstrutoUnario.bind(this)],
        [Variavel, this.traduzirConstrutoVariavel.bind(this)],
        [Vetor, this.traduzirConstrutoVetor.bind(this)],
    ]);

    dicionarioDeclaracoes = new Map<unknown, (...argumentos: any[]) => any>([
        [Ajuda, this.traduzirDeclaracaoAjuda.bind(this)],
        [Bloco, this.traduzirDeclaracaoBloco.bind(this)],
        [Enquanto, this.traduzirDeclaracaoEnquanto.bind(this)],
        [Comentario, this.traduzirConstrutoComentario.bind(this)],
        [Continua, () => 'continue'],
        [Escolha, this.traduzirDeclaracaoEscolha.bind(this)],
        [Expressao, this.traduzirDeclaracaoExpressao.bind(this)],
        [Fazer, this.traduzirDeclaracaoFazer.bind(this)],
        [Falhar, this.traduzirDeclaracaoFalhar.bind(this)],
        [FuncaoDeclaracao, this.traduzirDeclaracaoFuncao.bind(this)],
        [Importar, this.traduzirDeclaracaoImportar.bind(this)],
        [Leia, this.traduzirDeclaracaoLeia.bind(this)],
        [Para, this.traduzirDeclaracaoPara.bind(this)],
        [ParaCada, this.traduzirDeclaracaoParaCada.bind(this)],
        [Retorna, this.traduzirDeclaracaoRetorna.bind(this)],
        [Se, this.traduzirDeclaracaoSe.bind(this)],
        [Sustar, () => 'break'],
        [Classe, this.traduzirDeclaracaoClasse.bind(this)],
        [Tente, this.traduzirDeclaracaoTente.bind(this)],
        [Const, this.traduzirDeclaracaoConst.bind(this)],
        [ConstMultiplo, this.traduzirDeclaracaoConstMultiplo.bind(this)],
        [Var, this.traduzirDeclaracaoVar.bind(this)],
        [VarMultiplo, this.traduzirDeclaracaoVarMultiplo.bind(this)],
        [Escreva, this.traduzirDeclaracaoEscreva.bind(this)],
        [EscrevaMesmaLinha, this.traduzirDeclaracaoEscrevaMesmaLinha.bind(this)],
        [TendoComo, this.traduzirDeclaracaoTendoComo.bind(this)],
        [TextoDocumentacao, this.traduzirDeclaracaoTextoDocumentacao.bind(this)],
    ]);

    detectarImportacoesNecessarias(declaracoes: Declaracao[]): string {
        const importsNecessarios = new Set<string>();
        this.varrerDeclaracoesParaImports(declaracoes, importsNecessarios);

        if (importsNecessarios.size === 0) {
            return '';
        }

        return Array.from(importsNecessarios).join('\n') + '\n\n';
    }

    private varrerDeclaracoesParaImports(declaracoes: Declaracao[], imports: Set<string>): void {
        for (const declaracao of declaracoes) {
            const construtor = declaracao.constructor;

            if (construtor === Escreva || construtor === EscrevaMesmaLinha) {
                imports.add('import "wasi";');
            } else if (construtor === Bloco) {
                this.varrerDeclaracoesParaImports((declaracao as Bloco).declaracoes, imports);
            } else if (construtor === Se) {
                const se = declaracao as Se;
                if (se.caminhoEntao) {
                    this.varrerDeclaracoesParaImports([se.caminhoEntao], imports);
                }
                if (se.caminhoSenao) {
                    this.varrerDeclaracoesParaImports([se.caminhoSenao], imports);
                }
            } else if (construtor === Enquanto) {
                const enquanto = declaracao as Enquanto;
                this.varrerDeclaracoesParaImports([enquanto.corpo], imports);
            } else if (construtor === Para) {
                const para = declaracao as Para;
                this.varrerDeclaracoesParaImports([para.corpo], imports);
            } else if (construtor === ParaCada) {
                const paraCada = declaracao as ParaCada;
                this.varrerDeclaracoesParaImports([paraCada.corpo], imports);
            } else if (construtor === Fazer) {
                const fazer = declaracao as Fazer;
                this.varrerDeclaracoesParaImports([fazer.caminhoFazer], imports);
            } else if (construtor === FuncaoDeclaracao) {
                const funcao = declaracao as FuncaoDeclaracao;
                this.varrerDeclaracoesParaImports(funcao.funcao.corpo, imports);
            } else if (construtor === Classe) {
                const classe = declaracao as Classe;
                this.varrerDeclaracoesParaImports(classe.metodos, imports);
            } else if (construtor === Tente) {
                const tente = declaracao as Tente;
                this.varrerDeclaracoesParaImports(tente.caminhoTente, imports);
                if (tente.caminhoPegue.length > 0) {
                    for (const bloco of tente.caminhoPegue) {
                        this.varrerDeclaracoesParaImports(bloco.corpo, imports);
                    }
                }
                if (tente.caminhoFinalmente && tente.caminhoFinalmente.length > 0) {
                    this.varrerDeclaracoesParaImports(tente.caminhoFinalmente, imports);
                }
            }
        }
    }

    traduzir(declaracoes: Declaracao[]): string {
        let resultado = '';

        this.declaracoesDeClasses = declaracoes.filter(
            (declaracao) => declaracao instanceof Classe
        ) as Classe[];

        this.usaFuncaoResto = false;
        this.usaFuncaoDivisaoInteira = false;

        const importacoes = this.detectarImportacoesNecessarias(declaracoes);

        for (const declaracao of declaracoes) {
            resultado += `${this.dicionarioDeclaracoes.get(declaracao.constructor)(declaracao)} \n`;
        }

        return (
            importacoes +
            (this.usaFuncaoResto ? FUNCAO_RESTO : '') +
            (this.usaFuncaoDivisaoInteira ? FUNCAO_DIVISAO_INTEIRA : '') +
            resultado
        );
    }
}
