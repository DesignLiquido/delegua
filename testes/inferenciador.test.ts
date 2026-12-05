import { inferirTipoVariavel } from '../fontes/inferenciador';
import { Literal } from '../fontes/construtos/literal';
import { Classe } from '../fontes/declaracoes/classe';
import { DeleguaFuncao, DeleguaModulo, FuncaoPadrao } from '../fontes/interpretador/estruturas';
import { Simbolo } from '../fontes/lexador';
import tiposDeDadosPrimitivos from '../fontes/tipos-de-dados/primitivos';
import tipoDeDadosDelegua from '../fontes/tipos-de-dados/delegua';
import tiposDeSimbolos from '../fontes/tipos-de-simbolos/delegua';

describe('inferirTipoVariavel', () => {
    describe('inferência de vetores', () => {
        it('vetor vazio retorna vetor', () => {
            expect(inferirTipoVariavel([])).toBe('vetor');
        });

        it('vetor misto retorna vetor', () => {
            expect(inferirTipoVariavel([1, 'a', true])).toBe('vetor');
        });

        it('vetor com elemento nulo não deve lançar exceção - issue 1225', () => {
            expect(() => inferirTipoVariavel([null, 1, 2])).not.toThrow();
        });

        it('vetor com elemento nulo retorna vetor - issue 1225', () => {
            expect(inferirTipoVariavel([null, 1, 2])).toBe('vetor');
        });

        it('vetor com apenas elementos nulos retorna vetor', () => {
            expect(inferirTipoVariavel([null, null, null])).toBe('vetor');
        });

        it('vetor com elemento indefinido não deve lançar exceção', () => {
            expect(() => inferirTipoVariavel([undefined, 1, 2])).not.toThrow();
        });

        it('vetor de Literal com tipo uniforme retorna tipo[]', () => {
            const vetor = [
                new Literal(-1, 1, 'olá', 'texto'),
                new Literal(-1, 1, 'mundo', 'texto'),
            ];
            expect(inferirTipoVariavel(vetor)).toBe('texto[]');
        });

        it('vetor de Literal com tipos mistos retorna vetor', () => {
            const vetor = [
                new Literal(-1, 1, 1, 'número'),
                new Literal(-1, 1, 'olá', 'texto'),
            ];
            expect(inferirTipoVariavel(vetor)).toBe('vetor');
        });

        it('vetor de Literal lógicos retorna lógico[]', () => {
            const vetor = [new Literal(-1, 1, true, 'lógico'), new Literal(-1, 1, false, 'lógico')];
            expect(inferirTipoVariavel(vetor)).toBe('lógico[]');
        });

        it('vetor de Literal numéricos retorna número[]', () => {
            const vetor = [new Literal(-1, 1, 1, 'número'), new Literal(-1, 1, 2, 'número')];
            expect(inferirTipoVariavel(vetor)).toBe('número[]');
        });

        it('não confunde objetos que apenas imitam o nome de uma classe', () => {
            // A comparação é pela classe: `constructor.name` muda quando o código
            // passa por empacotadores, e não deve decidir o tipo.
            const vetor = [
                { constructor: { name: 'Literal' }, tipo: 'texto' },
                { constructor: { name: 'Literal' }, tipo: 'texto' },
            ];
            expect(inferirTipoVariavel(vetor)).toBe('vetor');
        });

        it('vetor de Literal continua tipado quando a classe é renomeada por empacotadores', () => {
            const nomeOriginal = Object.getOwnPropertyDescriptor(Literal, 'name');
            Object.defineProperty(Literal, 'name', { value: 'Literal2', configurable: true });
            try {
                const vetor = [new Literal(-1, 1, 'a', 'texto'), new Literal(-1, 1, 'b', 'texto')];
                expect(inferirTipoVariavel(vetor)).toBe('texto[]');
            } finally {
                Object.defineProperty(Literal, 'name', nomeOriginal as PropertyDescriptor);
            }
        });

        it('vetor de objetos com tipo misto retorna vetor', () => {
            const vetor = [{ tipo: 'registro' }, { tipo: 'entidade' }];
            expect(inferirTipoVariavel(vetor)).toBe('vetor');
        });
    });

    describe('inferência de tipos simples e símbolos', () => {
        it('deve inferir texto, número, longo, lógico, nulo e dicionário', () => {
            expect(inferirTipoVariavel('abc')).toBe('texto');
            expect(inferirTipoVariavel(10)).toBe('número');
            expect(inferirTipoVariavel(BigInt(10))).toBe('longo');
            expect(inferirTipoVariavel(true)).toBe('lógico');
            expect(inferirTipoVariavel(undefined)).toBe('nulo');
            expect(inferirTipoVariavel(null)).toBe('nulo');
            expect(inferirTipoVariavel({ chave: 'valor' })).toBe('dicionário');
        });

        it('deve inferir função e símbolo', () => {
            expect(inferirTipoVariavel(new FuncaoPadrao(0, () => true))).toBe('função');
            expect(inferirTipoVariavel(Symbol('s'))).toBe('símbolo');
        });

        it('deve inferir classes nomeadas especiais', () => {
            expect(inferirTipoVariavel(Object.create(DeleguaFuncao.prototype))).toBe('função');
            expect(inferirTipoVariavel(new DeleguaModulo('modulo'))).toBe('módulo');
            expect(inferirTipoVariavel(Object.create(Classe.prototype))).toBe('objeto');
        });

        it('não confunde classes que apenas têm o mesmo nome', () => {
            class DeleguaFuncao {}
            expect(inferirTipoVariavel(new DeleguaFuncao())).toBeUndefined();
        });

        it('deve inferir símbolos nativos mapeados', () => {
            const simboloBooleano = new Simbolo(tiposDeDadosPrimitivos.BOOLEANO as any, 'booleano', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloBooleano))).toContain('booleano');

            const simboloEnquanto = new Simbolo(tiposDeSimbolos.ENQUANTO as any, 'enquanto', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloEnquanto))).toContain('enquanto');

            const simboloEscreva = new Simbolo(tiposDeSimbolos.ESCREVA as any, 'escreva', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloEscreva))).toContain('escreva');

            const simboloFuncao = new Simbolo(tiposDeSimbolos.FUNCAO as any, 'funcao', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloFuncao))).toContain('funções');

            const simboloLeia = new Simbolo(tiposDeSimbolos.LEIA as any, 'leia', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloLeia))).toContain('entrada de dados');

            const simboloPara = new Simbolo(tiposDeSimbolos.PARA as any, 'para', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloPara))).toContain('loops para');

            const simboloRetorna = new Simbolo(tiposDeSimbolos.RETORNA as any, 'retorna', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloRetorna))).toContain('retornar valores');

            const simboloSe = new Simbolo(tiposDeSimbolos.SE as any, 'se', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloSe))).toContain('estruturas condicionais');

            const simboloTexto = new Simbolo(tiposDeDadosPrimitivos.TEXTO as any, 'texto', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloTexto))).toContain('tipo texto');

            const simboloVazio = new Simbolo(tipoDeDadosDelegua.VAZIO as any, 'vazio', null, 1, -1);
            expect(String(inferirTipoVariavel(simboloVazio))).toContain('não retornam valores');
        });
    });
});
