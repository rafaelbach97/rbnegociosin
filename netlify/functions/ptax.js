// Consulta a PTAX no Banco Central pelo servidor, para o navegador não depender de CORS.
exports.handler = async (event) => {
  const moeda = String((event.queryStringParameters || {}).moeda || '').toUpperCase();
  if (!['USD', 'EUR', 'ARS'].includes(moeda)) {
    return { statusCode: 400, body: 'moeda inválida' };
  }
  const pad = (n) => (n < 10 ? '0' : '') + n;
  const fmt = (d) => pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()) + '-' + d.getUTCFullYear();
  const now = new Date();
  const from = new Date(now.getTime() - 10 * 86400000);
  const url =
    "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)" +
    "?%40moeda='" + moeda + "'&%40dataInicial='" + fmt(from) + "'&%40dataFinalCotacao='" + fmt(now) + "'&%24top=200&%24format=json";
  try {
    const r = await fetch(url);
    if (!r.ok) return { statusCode: 502, body: 'BCB http ' + r.status };
    const body = await r.text();
    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=600' },
      body: body
    };
  } catch (e) {
    return { statusCode: 502, body: 'BCB indisponível' };
  }
};
