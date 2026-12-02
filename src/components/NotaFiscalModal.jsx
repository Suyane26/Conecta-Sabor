import { Modal, Button, Table } from "react-bootstrap";
import { formatarPreco } from "../utils/formatar";
import {
  formatarDataHoraFiscal,
  gerarChaveAcessoSimulada,
  gerarNumeroNota,
  obterDadosEmitente,
} from "../utils/notaFiscal";

export default function NotaFiscalModal({ show, onHide, pedido }) {
  if (!pedido) return null;
  const emitente = obterDadosEmitente(pedido);
  const numeroNota = gerarNumeroNota(pedido.id);
  const dataEmissao = formatarDataHoraFiscal(pedido.atualizadoEm || pedido.criadoEm || new Date());
  const chaveAcesso = gerarChaveAcessoSimulada(pedido.id, emitente.cnpjFormatado);
  const itens = Array.isArray(pedido.itens) ? pedido.itens : [];
  const subtotal = itens.reduce((acc, item) => acc + Number(item.preco || 0) * Number(item.quantidade || 1), 0);
  const totalExibido = pedido.total !== undefined && pedido.total !== null ? Number(pedido.total) : subtotal;
  const taxaEntrega = Math.max(0, totalExibido - subtotal);

  function escapar(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // AJUSTE 1 — impressão maior: antes cupom 80mm em folha A4 ficava minúsculo.
  // Agora usa a largura da folha (A4, 10mm de margem), fonte 14px, janela maior.
  // Continua imprimindo SÓ a nota, em 1 página para pedidos normais.
  function imprimirSomenteNota() {
    const janela = window.open("", "_blank", "width=700,height=800");
    if (!janela) { alert("Permita pop-ups neste site para imprimir a nota."); return; }
    const linhasItens = itens.map((item) => {
      const qtd = Number(item.quantidade || 1);
      const totalItem = Number(item.preco || 0) * qtd;
      return `<tr><td>${escapar(item.nome)}</td><td class="c">${qtd}x</td><td class="r">${escapar(formatarPreco(totalItem))}</td></tr>`;
    }).join("");
    const destino = pedido.tipo === "entrega" && pedido.endereco
      ? `<div class="destino"><strong>Destino:</strong> ${escapar(pedido.endereco)}${pedido.clienteTelefone ? `<br>Tel: ${escapar(pedido.clienteTelefone)}` : ""}</div>`
      : "";
    janela.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>NFC-e ${escapar(numeroNota)}</title><style>
      *{box-sizing:border-box} body{margin:0;font-family:monospace;font-size:14px;color:#000;background:#fff}
      .cupom{width:100%;max-width:180mm;margin:0 auto;padding:6mm}
      h1{font-size:19px;text-align:center;margin:0;text-transform:uppercase}
      .centro{text-align:center} .small{font-size:13px;color:#333} .badge{display:inline-block;border:1px solid #000;padding:3px 8px;font-size:11px;margin:6px 0}
      table{width:100%;border-collapse:collapse;margin:10px 0} th{border-bottom:1px solid #000;text-align:left;font-size:13px} td{padding:4px 0;vertical-align:top;font-size:14px} .c{text-align:center} .r{text-align:right}
      .linha{display:flex;justify-content:space-between;font-size:14px} .total{border-top:1px solid #000;margin-top:8px;padding-top:8px;font-weight:bold;font-size:16px}
      .destino{border:1px solid #ccc;padding:8px;border-radius:4px;margin:10px 0;font-size:13px}
      .chave{word-break:break-all;border:1px solid #ccc;padding:8px;border-radius:4px;font-size:13px}
      @page{size:A4;margin:10mm} @media print{body{margin:0} .cupom{width:100%;max-width:none}}
    </style></head><body><div class="cupom">
      <h1>${escapar(emitente.nomeFantasia)}</h1>
      <div class="centro small">CNPJ: ${escapar(emitente.cnpjFormatado)}<br>${escapar(emitente.endereco)}<br><span class="badge">AMBIENTE DE SIMULAÇÃO ACADÊMICA</span></div>
      <div class="linha"><span><strong>NFC-e nº:</strong> ${escapar(numeroNota)}</span><span><strong>Série:</strong> 001</span></div>
      <div><strong>Emissão:</strong> ${escapar(dataEmissao)}</div>
      <div><strong>Pedido:</strong> #${escapar(String(pedido.id).slice(0, 8).toUpperCase())}</div>
      <div><strong>Tipo:</strong> ${pedido.tipo === "entrega" ? "Entrega em domicílio" : "Retirada no balcão"}</div>
      ${destino}
      <table><thead><tr><th>Item</th><th class="c">Qtd</th><th class="r">Valor</th></tr></thead><tbody>${linhasItens}</tbody></table>
      <div class="linha"><span>Subtotal</span><span>${escapar(formatarPreco(subtotal))}</span></div>
      ${taxaEntrega > 0 ? `<div class="linha"><span>Taxa de entrega</span><span>${escapar(formatarPreco(taxaEntrega))}</span></div>` : ""}
      <div class="linha total"><span>TOTAL</span><span>${escapar(formatarPreco(totalExibido))}</span></div>
      <div class="small">Pagamento: ${escapar(pedido.formaPagamento || "Confirmado no pedido")}</div>
      <div class="centro small" style="margin-top:12px"><strong>Chave de Acesso (Simulada)</strong></div>
      <div class="chave">${escapar(chaveAcesso)}</div>
    </div><script>window.onload=function(){window.focus();window.print();};window.onafterprint=function(){window.close();};</script></body></html>`);
    janela.document.close();
  }

  function handleBaixarTxt() {
    const linhas = [
      "========================================",
      "         CONECTA SABOR - NFC-e SIMULADA",
      "   DOCUMENTO AUXILIAR DA NOTA FISCAL",
      "========================================",
      `Emitente: ${emitente.nomeFantasia}`,
      `CNPJ: ${emitente.cnpjFormatado}`,
      `Endereco: ${emitente.endereco}`,
      `NFC-e N: ${numeroNota}  Serie: 001`,
      `Emissao: ${dataEmissao}`,
      `Pedido: #${String(pedido.id).slice(0, 8).toUpperCase()}`,
      `Modalidade: ${pedido.tipo === "entrega" ? "Entrega" : "Retirada no balcao"}`,
      "----------------------------------------",
      "ITENS:",
      ...itens.map((item, idx) => {
        const qtd = Number(item.quantidade || 1);
        const unit = Number(item.preco || 0);
        return `${String(idx + 1).padStart(2, "0")} ${item.nome} | ${qtd}x ${formatarPreco(unit)} = ${formatarPreco(qtd * unit)}`;
      }),
      "----------------------------------------",
      `Subtotal: ${formatarPreco(subtotal)}`,
      ...(taxaEntrega > 0 ? [`Taxa entrega: ${formatarPreco(taxaEntrega)}`] : []),
      `TOTAL PAGO: ${formatarPreco(totalExibido)}`,
      `Pagamento: ${pedido.formaPagamento || "Pagamento simulado no app"}`,
      "----------------------------------------",
      "CHAVE DE ACESSO (SIMULACAO ACADEMICA):",
      chaveAcesso,
      "========================================",
    ];
    const blob = new Blob([linhas.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `NFCe-${numeroNota.replace(/\./g, "")}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Modal show={show} onHide={onHide} centered scrollable>
      <Modal.Header closeButton>
        <Modal.Title className="fs-6 fw-bold">Nota Fiscal Eletrônica Simulada (NFC-e)</Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ fontFamily: "monospace", fontSize: "0.85rem" }}>
        <div className="text-center border-bottom pb-2 mb-3">
          <div className="fw-bold text-uppercase">{emitente.nomeFantasia}</div>
          <div className="small text-muted">CNPJ: {emitente.cnpjFormatado}</div>
          <div className="small text-muted">{emitente.endereco}</div>
          <div className="badge bg-warning text-dark mt-2">AMBIENTE DE SIMULAÇÃO ACADÊMICA</div>
        </div>
        <div className="d-flex justify-content-between small mb-1"><span><strong>NFC-e nº:</strong> {numeroNota}</span><span><strong>Série:</strong> 001</span></div>
        <div className="small mb-1"><strong>Emissão:</strong> {dataEmissao}</div>
        <div className="small mb-1"><strong>Pedido:</strong> #{String(pedido.id).slice(0, 8).toUpperCase()}</div>
        <div className="small mb-3"><strong>Tipo:</strong> {pedido.tipo === "entrega" ? "Entrega em domicílio" : "Retirada no balcão"}</div>
        {pedido.tipo === "entrega" && pedido.endereco && (
          <div className="small bg-light p-2 rounded border mb-3"><strong>Destino:</strong> {pedido.endereco}{pedido.clienteTelefone && <div>Tel: {pedido.clienteTelefone}</div>}</div>
        )}
        <Table size="sm" borderless className="mb-2"><thead><tr className="border-bottom"><th>Item</th><th className="text-center">Qtd</th><th className="text-end">Valor</th></tr></thead>
          <tbody>{itens.map((item, i) => {
            const qtd = Number(item.quantidade || 1);
            return <tr key={i}><td>{item.nome}</td><td className="text-center">{qtd}x</td><td className="text-end">{formatarPreco(Number(item.preco || 0) * qtd)}</td></tr>;
          })}</tbody></Table>
        <div className="border-top pt-2">
          <div className="d-flex justify-content-between small"><span>Subtotal</span><span>{formatarPreco(subtotal)}</span></div>
          {taxaEntrega > 0 && <div className="d-flex justify-content-between small"><span>Taxa de entrega</span><span>{formatarPreco(taxaEntrega)}</span></div>}
          <div className="d-flex justify-content-between fw-bold fs-6 mt-1 pt-1 border-top"><span>TOTAL</span><span>{formatarPreco(totalExibido)}</span></div>
          <div className="small text-muted mt-1">Pagamento: {pedido.formaPagamento || "Confirmado no pedido"}</div>
        </div>
        <div className="mt-3 pt-2 border-top text-center"><div className="small fw-semibold text-muted mb-1">Chave de Acesso (Simulada)</div><div className="small text-break bg-light p-2 rounded border">{chaveAcesso}</div></div>
      </Modal.Body>
      <Modal.Footer className="d-flex justify-content-between">
        <Button variant="outline-secondary" size="sm" onClick={handleBaixarTxt}>Baixar Cupom (.txt)</Button>
        <div className="d-flex gap-2">
          {/* AJUSTE 2 — antes era variant="outline-dark": texto escuro em fundo escuro, só aparecia no hover.
              Agora é sólido (primary), visível sempre, no claro e no escuro. */}
          <Button variant="primary" size="sm" onClick={imprimirSomenteNota}>Imprimir</Button>
          <Button variant="primary" size="sm" onClick={onHide}>Fechar</Button>
        </div>
      </Modal.Footer>
    </Modal>
  );
}
