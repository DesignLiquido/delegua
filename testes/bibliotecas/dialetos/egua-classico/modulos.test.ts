import { AvaliadorSintaticoEguaClassico } from '../../../../fontes/avaliador-sintatico/dialetos';
import { carregarModuloPorNome } from '../../../../fontes/bibliotecas/dialetos/egua-classico';
import { ErroEmTempoDeExecucao } from '../../../../fontes/excecoes';
import { InterpretadorEguaClassico } from '../../../../fontes/interpretador/dialetos';
import { LexadorEguaClassico } from '../../../../fontes/lexador/dialetos';

const chamar = (modulo: any, nome: string, ...argumentos: any[]): Promise<any> =>
    modulo[nome].chamar(undefined, argumentos, null);

const executar = async (nomeModulo: string, codigo: string[]) => {
    const saidas: any[] = [];
    const interpretador = new InterpretadorEguaClassico(process.cwd());
    interpretador.funcaoDeRetorno = (texto: any) => saidas.push(texto);
    interpretador.pilhaEscoposExecucao.definirVariavel('m', carregarModuloPorNome(nomeModulo));

    const retornoLexador = new LexadorEguaClassico().mapear(codigo);
    const retornoAvaliador = await new AvaliadorSintaticoEguaClassico().analisar(
        retornoLexador,
        -1
    );
    const retorno = await interpretador.interpretar(retornoAvaliador.declaracoes);
    return { erros: retorno.erros, saidas };
};

describe('Módulos (Égua Clássico)', () => {
    it('Módulo inexistente', () => {
        expect(carregarModuloPorNome('inexistente')).toBeNull();
    });

    it('Módulo `textos` recebe os argumentos da chamada', async () => {
        const textos = carregarModuloPorNome('textos');
        expect(await chamar(textos, 'maiusculo', 'abc')).toBe('ABC');
    });

    describe('matematica', () => {
        const matematica = carregarModuloPorNome('matematica');

        it.each([
            ['arredondar', 4.5, 5],
            ['arredondar', 4.3, 4],
            ['teto', 4.2, 5],
            ['absoluto', -7, 7],
            ['absoluto', 5, 5],
            ['sinal', -5, -1],
            ['sinal', 0, 0],
            ['sinal', 5, 1],
            ['raiz_cubica', 27, 3],
            ['log_base2', 8, 3],
            ['log_base10', 100, 2],
            ['sen_hiperbolico', 0, 0],
            ['cos_hiperbolico', 0, 1],
            ['tan_hiperbolico', 0, 0],
            ['fatorial', 0, 1],
            ['fatorial', 5, 120],
            ['eh_par', 4, true],
            ['eh_par', 3, false],
            ['eh_impar', 3, true],
            ['eh_impar', 4, false],
            ['somatorio', [1, 2, 3, 4], 10],
            ['produto', [2, 3, 4], 24],
        ])('%s(%j) = %j', async (nome: string, argumento: any, esperado: any) => {
            expect(await chamar(matematica, nome, argumento)).toBe(esperado);
        });

        it.each([
            'arredondar',
            'teto',
            'absoluto',
            'sinal',
            'raiz_cubica',
            'log_base2',
            'log_base10',
            'sen_hiperbolico',
            'cos_hiperbolico',
            'tan_hiperbolico',
            'fatorial',
            'eh_par',
            'eh_impar',
            'somatorio',
            'produto',
        ])('%s() rejeita argumentos inválidos', async (nome: string) => {
            await expect(chamar(matematica, nome, null)).rejects.toThrow(ErroEmTempoDeExecucao);
            await expect(chamar(matematica, nome, 'abc')).rejects.toThrow(ErroEmTempoDeExecucao);
        });

        it('fatorial() exige inteiro não negativo', async () => {
            await expect(chamar(matematica, 'fatorial', -1)).rejects.toThrow('maior ou igual a zero');
            await expect(chamar(matematica, 'fatorial', 2.5)).rejects.toThrow('inteiro');
        });

        it.each(['somatorio', 'produto'])(
            '%s() rejeita vetor vazio ou não numérico',
            async (nome: string) => {
                await expect(chamar(matematica, nome, [])).rejects.toThrow('Vetor vazio');
                await expect(chamar(matematica, nome, [1, 'a'])).rejects.toThrow('numéricos');
            }
        );

        it('Chamada por código Égua', async () => {
            const { erros, saidas } = await executar('matematica', [
                'var vetor = [1, 2, 3, 4];',
                'var numero = 5;',
                'escreva(m.arredondar(4.5));',
                'escreva(m.fatorial(numero));',
                'escreva(m.eh_par(3));',
                'escreva(m.somatorio(vetor));',
                'escreva(m.produto([2, 3, 4]));',
                'escreva(m.somatorio([numero, 1]));',
            ]);

            expect(erros).toHaveLength(0);
            expect(saidas.map(String)).toEqual(['5', '120', 'falso', '10', '24', '6']);
        });
    });

    describe('tempo', () => {
        const tempo = carregarModuloPorNome('tempo');

        afterEach(() => {
            jest.useRealTimers();
        });

        it('dia(), mes(), ano() e dia_da_semana()', async () => {
            // 15/06/2024 foi um sábado.
            jest.useFakeTimers({
                now: new Date(2024, 5, 15, 12),
                doNotFake: ['nextTick', 'setImmediate', 'queueMicrotask'],
            });
            expect(await chamar(tempo, 'dia')).toBe(15);
            expect(await chamar(tempo, 'mes')).toBe(6);
            expect(await chamar(tempo, 'ano')).toBe(2024);
            expect(await chamar(tempo, 'dia_da_semana')).toBe('sábado');
        });

        it('formate_data()', async () => {
            const data = new Date(2024, 5, 5);
            expect(await chamar(tempo, 'formate_data', data, 'DD/MM/AAAA')).toBe('05/06/2024');
            expect(await chamar(tempo, 'formate_data', data, 'AAAA-MM-DD')).toBe('2024-06-05');
            await expect(chamar(tempo, 'formate_data', '05/06/2024', 'DD')).rejects.toThrow(
                'O primeiro parâmetro deve ser uma data'
            );
            await expect(chamar(tempo, 'formate_data', data, null)).rejects.toThrow(
                'O segundo parâmetro deve ser um texto'
            );
        });

        it('textoParaData()', async () => {
            const data = await chamar(tempo, 'textoParaData', '29/02/2024');
            expect(await chamar(tempo, 'formate_data', data, 'DD/MM/AAAA')).toBe('29/02/2024');
            for (const invalida of ['31/02/2024', '29/02/2023', '31/04/2024']) {
                await expect(chamar(tempo, 'textoParaData', invalida)).rejects.toThrow(
                    'não existe no calendário'
                );
            }
        });

        it.each(['diferença', 'diferenca'])('%s()', async (nome: string) => {
            const data1 = new Date(2024, 0, 1);
            const data2 = new Date(2024, 0, 11);
            expect(await chamar(tempo, nome, data1, data2)).toBe(10);
            expect(await chamar(tempo, nome, data2, data1)).toBe(10);
            await expect(chamar(tempo, nome, data1, '11/01/2024')).rejects.toThrow(
                'Ambos os parâmetros devem ser datas'
            );
        });

        it('pausa()', async () => {
            const inicio = Date.now();
            await chamar(tempo, 'pausa', 20);
            expect(Date.now() - inicio).toBeGreaterThanOrEqual(20);
            await expect(chamar(tempo, 'pausa', -1)).rejects.toThrow(ErroEmTempoDeExecucao);
            await expect(chamar(tempo, 'pausa', '20')).rejects.toThrow(ErroEmTempoDeExecucao);
        });

        it('Chamada por código Égua', async () => {
            const { erros, saidas } = await executar('tempo', [
                'var data1 = m.textoParaData("01/01/2024");',
                'var data2 = m.textoParaData("11/01/2024");',
                'escreva(m.formate_data(data2, "DD/MM/AAAA"));',
                'escreva(m.diferença(data1, data2));',
                'escreva(m.diferenca(data1, data2));',
            ]);

            expect(erros).toHaveLength(0);
            expect(saidas.map(String)).toEqual(['11/01/2024', '10', '10']);
        });
    });
});
