import { AvaliadorSintatico } from '../../fontes/avaliador-sintatico';
import { Importar } from '../../fontes/declaracoes';
import { Lexador } from '../../fontes/lexador';

describe('Avaliador sintático: sincronização após erro', () => {
    async function analisar(linhas: string[]) {
        const lexador = new Lexador();
        const avaliador = new AvaliadorSintatico();
        return await avaliador.analisar(lexador.mapear(linhas, -1), -1);
    }

    it('retoma a análise na importação seguinte a uma importação inválida', async () => {
        const retorno = await analisar([
            'importar { de "./a"',
            'importar { b } de "./b"',
            'escreva(b)',
        ]);

        expect(retorno.erros).toHaveLength(1);
        const importacoes = retorno.declaracoes.filter((d) => d instanceof Importar) as Importar[];
        expect(importacoes.map((i) => i.elementosImportacao.map((e) => e.lexema))).toEqual([['b']]);
    });

    it('retoma a análise em constante e interface seguintes a um erro', async () => {
        const retorno = await analisar([
            'var x = (1 +',
            'constante LIMITE = 10',
            'interface Forma {',
            '    area(): real',
            '}',
            'escreva(LIMITE)',
        ]);

        expect(retorno.erros).toHaveLength(1);
        const nomes = retorno.declaracoes.map((d: any) => d.simbolo?.lexema).filter(Boolean);
        expect(nomes).toEqual(expect.arrayContaining(['LIMITE', 'Forma']));
    });
});
