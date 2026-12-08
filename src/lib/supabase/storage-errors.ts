type StorageUploadStage = "photo" | "model";

type StorageErrorRecord = Record<string, unknown>;

function getErrorString(error: unknown, key: string): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const value = (error as StorageErrorRecord)[key];
  return typeof value === "string" || typeof value === "number" ? String(value) : undefined;
}

export function getStorageUploadErrorMessage(error: unknown, stage: StorageUploadStage): string {
  const status = getErrorString(error, "statusCode") ?? getErrorString(error, "status");
  const name = error instanceof Error ? error.name : getErrorString(error, "name");
  const details = [
    getErrorString(error, "code"),
    getErrorString(error, "error"),
    error instanceof Error ? error.message : getErrorString(error, "message"),
  ].filter(Boolean).join(" ").toLowerCase();
  const subject = stage === "photo" ? "a foto do prato" : "o modelo 3D do prato";

  if (status === "401" || /jwt expired|invalid jwt|not authenticated|auth session missing/.test(details)) {
    return "Sua sessão expirou. Entre novamente no painel e tente enviar o prato.";
  }
  if (status === "403" || /row-level security|permission denied|unauthorized|forbidden|not authorized/.test(details)) {
    return `Sua conta não tem permissão para enviar ${subject} a este restaurante. Confira seu acesso à equipe do restaurante.`;
  }
  if (/bucket.{0,30}(not found|does not exist|not exist)|(?:not found|does not exist).{0,30}bucket/.test(details) || status === "404") {
    return "O armazenamento de arquivos deste projeto não está disponível. A configuração do Supabase precisa ser verificada.";
  }
  if (status === "413" || /payload too large|file size|size limit|exceeds? (?:the )?limit|too large/.test(details)) {
    return stage === "photo"
      ? "O armazenamento recusou a foto do prato por causa do limite de tamanho. Reduza a imagem e tente novamente."
      : "O modelo 3D gerado excedeu o limite de armazenamento. Tente uma imagem de origem mais simples ou peça ao suporte para revisar o limite do bucket.";
  }
  if (status === "415" || /mime type|content[- ]type|unsupported media type|allowed mime/.test(details)) {
    return stage === "photo"
      ? "O armazenamento não aceita o formato da foto do prato. Use JPG, PNG ou WebP."
      : "O armazenamento não aceitou o formato 3D gerado. Peça ao suporte para confirmar que o bucket aceita arquivos GLB.";
  }
  if (/invalid (?:object )?(?:key|path)|path (?:is )?(?:invalid|empty)|key (?:is )?(?:invalid|empty)/.test(details)) {
    return "Não foi possível determinar o destino do arquivo. Atualize o painel e tente novamente.";
  }
  if (name === "TypeError" || name === "AbortError" || /failed to fetch|fetch failed|network|connection|timed? out/.test(details)) {
    return "A conexão com o armazenamento falhou. Confira sua internet e tente novamente.";
  }
  return `Não foi possível enviar ${subject}. Tente novamente; se o problema persistir, peça ao suporte para verificar os registros do servidor.`;
}
