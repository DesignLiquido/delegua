import { ErroEmTempoDeExecucao } from '../../../excecoes';

// Retorna uma data completa
module.exports.tempo = function () {
    return new Date();
};

// Retorna os segundos atuais do sistema
module.exports.segundos = function () {
    return new Date().getSeconds();
};

// Retorna os minutos atuais do sistema
module.exports.minutos = function () {
    return new Date().getMinutes();
};

// Retorna a hora atual do sistema
module.exports.horas = function () {
    return new Date().getHours();
};

/**
 * Retorna uma instância de Date do JavaScript da data passada por parâmetro, no formato DD/MM/AAAA.
 * @param {string} dataComoTexto A data a ser convertida como texto, no formato DD/MM/AAAA.
 * @returns A data como um objeto Date to JavaScript.
 */
module.exports.textoParaData = function (dataComoTexto) {
    const regex = /^(0[1-9]|[12][0-9]|3[01])[/](0[1-9]|1[012])[/](19|20)\d\d$/;

    if (typeof dataComoTexto !== 'string' || !regex.test(dataComoTexto)) {
        throw new ErroEmTempoDeExecucao(
            this.token,
            "O parâmetro passado deve ser um texto com a data no formato DD/MM/AAAA. Ex: '01/01/2014'"
        );
    }

    const date = new Date(converterDataPtParaIso(dataComoTexto));
    if (date.getUTCDate() !== Number(dataComoTexto.slice(0, 2))) {
        throw new ErroEmTempoDeExecucao(
            this.token,
            `A data '${dataComoTexto}' não existe no calendário. Informe uma data válida no formato DD/MM/AAAA.`
        );
    }

    const timezoneOffset = date.getTimezoneOffset();

    return new Date(date.getTime() + timezoneOffset * 60 * 1000);
};

function converterDataPtParaIso(date) {
    const day = date.split('/')[0];
    const month = date.split('/')[1];
    const year = date.split('/')[2];

    return `${year}-${month}-${day}`;
}

/**
 * Retorna o dia do mês atual (1-31).
 * @returns O dia do mês.
 */
module.exports.dia = function () {
    return new Date().getDate();
};

/**
 * Retorna o mês atual (1-12).
 * @returns O mês.
 */
module.exports.mes = function () {
    return new Date().getMonth() + 1;
};

/**
 * Retorna o ano atual.
 * @returns O ano completo.
 */
module.exports.ano = function () {
    return new Date().getFullYear();
};

/**
 * Retorna o nome do dia da semana em português.
 * @returns O nome do dia da semana (domingo, segunda, etc.).
 */
module.exports.dia_da_semana = function () {
    const dias = [
        'domingo',
        'segunda-feira',
        'terça-feira',
        'quarta-feira',
        'quinta-feira',
        'sexta-feira',
        'sábado',
    ];
    return dias[new Date().getDay()];
};

/**
 * Formata uma data conforme o formato especificado.
 * @param {Date} data A data a ser formatada.
 * @param {string} formato O formato desejado (ex: "DD/MM/AAAA", "AAAA-MM-DD").
 * @returns A data formatada como texto.
 */
module.exports.formate_data = function (data, formato) {
    if (!(data instanceof Date)) {
        throw new ErroEmTempoDeExecucao(
            this.simbolo,
            'O primeiro parâmetro deve ser uma data em tempo.formate_data(data, formato).'
        );
    }

    if (typeof formato !== 'string') {
        throw new ErroEmTempoDeExecucao(
            this.simbolo,
            'O segundo parâmetro deve ser um texto em tempo.formate_data(data, formato).'
        );
    }

    const dia = String(data.getDate()).padStart(2, '0');
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const ano = String(data.getFullYear());

    return formato.replace('DD', dia).replace('MM', mes).replace('AAAA', ano);
};

/**
 * Calcula a diferença em dias entre duas datas.
 * @param {Date} data1 A primeira data.
 * @param {Date} data2 A segunda data.
 * @returns A diferença em dias (valor absoluto).
 */
module.exports.diferença = function (data1, data2) {
    if (!(data1 instanceof Date) || !(data2 instanceof Date)) {
        throw new ErroEmTempoDeExecucao(
            this.simbolo,
            'Ambos os parâmetros devem ser datas em tempo.diferença(data1, data2).'
        );
    }

    const diffMs = Math.abs(data2.getTime() - data1.getTime());
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

// Mantido para compatibilidade com a grafia publicada na versão 1.3.14.
module.exports.diferenca = module.exports.diferença;

/**
 * Pausa a execução por um tempo determinado.
 * @param {number} milissegundos O tempo de pausa em milissegundos.
 */
module.exports.pausa = function (milissegundos) {
    if (typeof milissegundos !== 'number' || milissegundos < 0) {
        throw new ErroEmTempoDeExecucao(
            this.simbolo,
            'O parâmetro deve ser um número positivo em tempo.pausa(milissegundos).'
        );
    }

    const inicio = Date.now();
    while (Date.now() - inicio < milissegundos) {
        // busy wait
    }
};
