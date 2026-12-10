import { AnalisadorSemantico } from '../../fontes/analisador-semantico';
import { AvaliadorSintatico } from '../../fontes/avaliador-sintatico';
import { Chamada } from '../../fontes/construtos';
import { Importar, Para, Retorna } from '../../fontes/declaracoes';
import { FormatadorDelegua } from '../../fontes/formatadores';
import { Interpretador } from '../../fontes/interpretador';
import { Lexador } from '../../fontes/lexador';

async function analisar(linhas: string[]) {
    const retornoLexador = new Lexador().mapear(linhas, -1);
    return await new AvaliadorSintatico().analisar(retornoLexador, -1);
}

function buscarRetornos(no: any, encontrados: Retorna[] = [], visitados = new Set<any>()): Retorna[] {
    if (!no || typeof no !== 'object' || visitados.has(no)) return encontrados;
    visitados.add(no);
    if (no instanceof Retorna) encontrados.push(no);
    for (const valor of Object.values(no)) {
        if (Array.isArray(valor)) valor.forEach((v) => buscarRetornos(v, encontrados, visitados));
        else if (valor && typeof valor === 'object') buscarRetornos(valor, encontrados, visitados);
    }
    return encontrados;
}

describe('Retorno estruturado: retorna { campo: valor }', () => {
    const classePonto = [
        'classe Ponto {',
        '    x: número',
        '    y: número',
        '    construtor(x: número, y: número) {',
        '        isto.x = x',
        '        isto.y = y',
        '    }',
        '}',
    ];

    it('constrói a classe de retorno, passando os campos pelos nomes dos parâmetros', async () => {
        const retorno = await analisar([
            ...classePonto,
            'funcao origem(): Ponto {',
            '    retorna {',
            '        y: 2.0,',
            '        x: 1.0,',
            '    }',
            '}',
        ]);

        expect(retorno.erros).toEqual([]);
        const [retorna] = buscarRetornos(retorno.declaracoes);
        const chamada = retorna.valor as Chamada;
        expect(chamada).toBeInstanceOf(Chamada);
        expect(chamada.tipo).toBe('Ponto');
        expect((chamada.entidadeChamada as any).simbolo.lexema).toBe('Ponto');
        expect(chamada.argumentos.map((a: any) => a.valor)).toEqual([1, 2]);
        expect(chamada.literalEstruturado?.campos.map((c) => c.lexema)).toEqual(['y', 'x']);
    });

    it('produz o objeto ao interpretar', async () => {
        const saidas: string[] = [];
        const interpretador = new Interpretador(process.cwd(), false, (t: string) => saidas.push(t), (t: string) => saidas.push(t));
        const retorno = await analisar([
            ...classePonto,
            'funcao origem(): Ponto {',
            '    retorna { y: 2, x: 1 }',
            '}',
            'var p = origem()',
            'escreva(p.x, p.y)',
        ]);
        expect(retorno.erros).toEqual([]);

        const resultado = await interpretador.interpretar(retorno.declaracoes);

        expect(resultado.erros).toEqual([]);
        expect(saidas).toEqual(['1 2']);
    });

    it('usa a ordem escrita quando a classe não é conhecida (por exemplo, importada)', async () => {
        const retorno = await analisar([
            'importar { Ponto } de "./ponto"',
            'funcao origem(): Ponto {',
            '    retorna {',
            '        x: 0.0,',
            '        y: 1.0,',
            '    }',
            '}',
        ]);

        expect(retorno.erros).toEqual([]);
        const [retorna] = buscarRetornos(retorno.declaracoes);
        expect((retorna.valor as Chamada).argumentos.map((a: any) => a.valor)).toEqual([0, 1]);
    });

    it('aceita retorno estruturado em método que devolve a própria classe', async () => {
        const retorno = await analisar([
            'classe Ponto {',
            '    x: número',
            '    y: número',
            '    construtor(x: número, y: número) {',
            '        isto.x = x',
            '        isto.y = y',
            '    }',
            '    trocado(): Ponto {',
            '        retorna { x: isto.y, y: isto.x }',
            '    }',
            '}',
        ]);

        expect(retorno.erros).toEqual([]);
    });

    it('aponta campo que não é parâmetro do construtor', async () => {
        const retorno = await analisar([
            ...classePonto,
            'funcao origem(): Ponto {',
            '    retorna { x: 0, z: 1 }',
            '}',
        ]);

        expect(retorno.erros.map((e) => e.message)).toEqual([
            "O construtor de 'Ponto' não tem parâmetro 'z'. Parâmetros: x, y.",
        ]);
    });

    it('aponta campo obrigatório ausente', async () => {
        const retorno = await analisar([
            ...classePonto,
            'funcao origem(): Ponto {',
            '    retorna { x: 0 }',
            '}',
        ]);

        expect(retorno.erros.map((e) => e.message)).toEqual([
            "Falta o campo 'y' no retorno estruturado de 'Ponto'.",
        ]);
    });

    it('mantém dicionários em funções que não devolvem classe', async () => {
        const retorno = await analisar([
            'funcao dados(): dicionário {',
            '    retorna { "a": 1 }',
            '}',
        ]);

        expect(retorno.erros).toEqual([]);
        const [retorna] = buscarRetornos(retorno.declaracoes);
        expect(retorna.valor).not.toBeInstanceOf(Chamada);
    });

    it('é reproduzido pelo formatador na forma escrita', async () => {
        const retorno = await analisar([
            ...classePonto,
            'funcao origem(): Ponto {',
            '    retorna { y: 2, x: 1 }',
            '}',
        ]);

        const formatado = new FormatadorDelegua('\n').formatar(retorno.declaracoes);

        expect(formatado).toContain('retorna {y: 2, x: 1}');
    });
});

describe('Membros implícitos de classe estrangeira', () => {
    it('aceita e tipa tamanhoEmBytes() como inteiro', async () => {
        const retorno = await analisar([
            'classe estrangeira Registro {',
            '    valor: inteiro',
            '}',
            'var tamanho = Registro.tamanhoEmBytes()',
            'escreva(tamanho)',
        ]);
        expect(retorno.erros).toEqual([]);
        expect((retorno.declaracoes.find((d: any) => d.simbolo?.lexema === 'tamanho') as any).tipo).toBe('inteiro');

        const { diagnosticos } = await new AnalisadorSemantico().analisar(retorno.declaracoes);

        expect(diagnosticos.filter((d) => d.mensagem.includes('tamanhoEmBytes'))).toEqual([]);
    });

    it('não oferece tamanhoEmBytes() a classes comuns', async () => {
        const retorno = await analisar([
            'classe Comum {',
            '    valor: inteiro',
            '}',
            'var c: Comum = Comum()',
            'escreva(c.tamanhoEmBytes())',
        ]);

        const { diagnosticos } = await new AnalisadorSemantico().analisar(retorno.declaracoes);

        expect(diagnosticos.map((d) => d.mensagem)).toContainEqual(
            "Método não encontrado na classe 'Comum': tamanhoEmBytes."
        );
    });
});

describe('Importação para re-exportação', () => {
    it.each([
        'importar { dobro, triplo } de "./a" para re-exportacao',
        'importar { dobro, triplo } de "./a" para re-exportação',
        'importar { dobro, triplo } de "./a" para reexportacao',
    ])('reconhece %s', async (linha) => {
        const retorno = await analisar([linha]);

        expect(retorno.erros).toEqual([]);
        const importar = retorno.declaracoes[0] as Importar;
        expect(importar.paraReexportacao).toBe(true);
        expect(importar.elementosImportacao.map((e) => e.lexema)).toEqual(['dobro', 'triplo']);
    });

    it('não avisa que nomes importados para re-exportação não são usados', async () => {
        const retorno = await analisar([
            'importar { dobro } de "./a" para re-exportacao',
            'importar { triplo } de "./a"',
        ]);

        const { diagnosticos } = await new AnalisadorSemantico().analisar(retorno.declaracoes);

        expect(diagnosticos.map((d) => d.mensagem)).toEqual(["Importação 'triplo' nunca é usada."]);
    });

    it('não confunde com um laço para na linha seguinte', async () => {
        const retorno = await analisar([
            'importar { dobro } de "./a"',
            'para (var i = 0; i < 2; i++) {',
            '    escreva(dobro(i))',
            '}',
        ]);

        expect(retorno.erros).toEqual([]);
        expect((retorno.declaracoes[0] as Importar).paraReexportacao).toBe(false);
        expect(retorno.declaracoes[1]).toBeInstanceOf(Para);
    });

    it('aponta sufixo inválido', async () => {
        const retorno = await analisar(['importar { dobro } de "./a" para outra-coisa']);

        expect(retorno.erros.map((e) => e.message)).toContain(
            "Esperado 're-exportacao' após 'para' em declaração de importação."
        );
    });

    it('é reproduzida pelo formatador', async () => {
        const retorno = await analisar([
            'importar { dobro, triplo } de "./a" para re-exportacao',
            'importar tudo como m de "./b"',
        ]);

        const formatado = new FormatadorDelegua('\n').formatar(retorno.declaracoes);

        expect(formatado.split('\n')).toEqual(
            expect.arrayContaining([
                'importar { dobro, triplo } de "./a" para re-exportacao',
                'importar tudo como m de "./b"',
            ])
        );
    });
});
