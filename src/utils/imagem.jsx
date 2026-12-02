export function comprimirImagem(arquivo, maxLado = 640, qualidade = 0.72) {
  return new Promise((resolve, reject) => {
    if (!arquivo || !arquivo.type || !arquivo.type.startsWith("image/")) { reject(new Error("Escolha um arquivo de imagem.")); return; }
    if (arquivo.size > 10 * 1024 * 1024) { reject(new Error("Imagem muito grande. Escolha uma com até 10 MB.")); return; }
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    leitor.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Imagem inválida."));
      img.onload = () => {
        const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
        const largura = Math.max(1, Math.round(img.width * escala));
        const altura = Math.max(1, Math.round(img.height * escala));
        const canvas = document.createElement("canvas"); canvas.width = largura; canvas.height = altura;
        const ctx = canvas.getContext("2d"); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, largura, altura); ctx.drawImage(img, 0, 0, largura, altura);
        resolve(canvas.toDataURL("image/jpeg", qualidade));
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}
