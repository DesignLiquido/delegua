import { MicroLexador } from '../../fontes/lexador/micro-lexador';

import tiposDeSimbolos from '../../fontes/tipos-de-simbolos/microgramaticas/delegua';

describe('Lexador', () => {
    describe('mapear()', () => {
        let microLexador: MicroLexador;

        beforeEach(() => {
            microLexador = new MicroLexador();
        });

        describe('Cenários de sucesso', () => {
            it('Código vazio', () => {
                const resultado = microLexador.mapear('');

                expect(resultado).toBeTruthy();
                expect(resultado.simbolos).toHaveLength(0);
            });

            it('Literal', () => {
                const resultado = microLexador.mapear('2');

                expect(resultado).toBeTruthy();
                expect(resultado.simbolos).toHaveLength(1);
            });

            it('Variável', () => {
                const resultado = microLexador.mapear('teste');

                expect(resultado).toBeTruthy();
                expect(resultado.simbolos).toHaveLength(1);
            });

            it('Soma', () => {
                const resultado = microLexador.mapear('teste + 2');

                expect(resultado).toBeTruthy();
                expect(resultado.simbolos).toHaveLength(3);
            });

            it('Operações matemáticas encadeadas', () => {
                const resultado = microLexador.mapear('1 * 2 - 3 % 4');

                expect(resultado).toBeTruthy();
                expect(resultado.simbolos).toHaveLength(7);
            });

            it('Operações matemáticas encadeadas', () => {
                const resultado = microLexador.mapear('somar(2, 3)');

                expect(resultado).toBeTruthy();
                expect(resultado.simbolos).toHaveLength(6);
            });

            it('Vetores literais', () => {
                const resultado = microLexador.mapear('[1, 2, 3, 4, 5]');

                expect(resultado).toBeTruthy();
                expect(resultado.simbolos).toHaveLength(11);
            });

            it('Operador Elvis', () => {
                const resultado = microLexador.mapear('nulo ?: 123');

                expect(resultado).toBeTruthy();
                expect(resultado.simbolos).toHaveLength(3);
                expect(resultado.simbolos[1].tipo).toBe(tiposDeSimbolos.ELVIS);
            });

            it.each([
                ['1e3', 1000],
                ['1E6', 1000000],
                ['1e+3', 1000],
                ['2.5e-3', 0.0025],
            ])('Notação científica %s (issue #1499)', (entrada, literalEsperado) => {
                const resultado = microLexador.mapear(entrada);

                expect(resultado.erros).toHaveLength(0);
                expect(resultado.simbolos).toHaveLength(1);
                expect(resultado.simbolos[0]).toEqual(
                    expect.objectContaining({
                        tipo: tiposDeSimbolos.NUMERO,
                        lexema: entrada,
                        literal: literalEsperado,
                    })
                );
            });
        });

        describe('Cenários de falha', () => {
            it.each(['1e', '1e+', '1e-'])(
                'Notação científica inválida %s (issue #1499)',
                (entrada) => {
                    const resultado = microLexador.mapear(entrada);

                    expect(resultado.erros).toHaveLength(1);
                    expect(resultado.erros[0].mensagem).toBe(
                        `Literal numérico inválido: ${entrada}`
                    );
                }
            );
        });
    });
});
