interface ProfilePicCache {
  url: string;
  timestamp: number;
}

class ProfilePicCacheService {
  private static cache = new Map<string, ProfilePicCache>();
  private static readonly TTL = 24 * 60 * 60 * 1000; // 24 horas em millisegundos
  private static cleanupInterval: NodeJS.Timeout;

  static {
    // Inicializa limpeza automática do cache
    this.startCleanupInterval();
  }

  /**
   * Obtém uma foto de perfil do cache
   */
  static get(contactId: string): string | null {
    const cached = this.cache.get(contactId);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > this.TTL) {
      this.cache.delete(contactId);
      return null;
    }

    return cached.url;
  }

  /**
   * Armazena uma foto de perfil no cache
   */
  static set(contactId: string, profilePicUrl: string): void {
    this.cache.set(contactId, {
      url: profilePicUrl,
      timestamp: Date.now()
    });
  }

  /**
   * Remove uma entrada específica do cache
   */
  static delete(contactId: string): boolean {
    return this.cache.delete(contactId);
  }

  /**
   * Limpa todo o cache
   */
  static clear(): void {
    this.cache.clear();
  }

  /**
   * Obtém estatísticas do cache
   */
  static getStats(): { size: number; ttl: number } {
    return {
      size: this.cache.size,
      ttl: this.TTL
    };
  }

  /**
   * Limpa entradas expiradas do cache
   */
  private static cleanExpiredEntries(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.TTL) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Inicia o intervalo de limpeza automática
   */
  private static startCleanupInterval(): void {
    // Limpa cache expirado a cada hora
    this.cleanupInterval = setInterval(() => {
      this.cleanExpiredEntries();
    }, 60 * 60 * 1000);
  }

  /**
   * Para o intervalo de limpeza automática
   */
  static stopCleanupInterval(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}

export default ProfilePicCacheService; 