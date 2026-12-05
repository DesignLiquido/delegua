export interface EscopoVariavel {
    nome: string;
    tipo: string;
    imutavel: boolean;
    valor?: any;
    inicializada: boolean;
    usada: boolean;
    hashArquivo: number;
    linha: number;
    /** Colunas do símbolo da declaração, no formato de `Simbolo` (1-based, fim inclusivo). */
    colunaInicio?: number;
    colunaFim?: number;
    /** Nome trazido por `importar { ... } de` ou `importar tudo de`. */
    importada?: boolean;
}
