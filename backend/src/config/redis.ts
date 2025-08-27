export default`redis://${process.env.REDIS_HOST||"127.0.0.1"}:${process.env.REDIS_PORT || 6379}`

export const redisConfig = {
    host: process.env.REDIS_HOST||"127.0.0.1",   // Endereço do servidor Redis
    port: parseInt(process.env.REDIS_PORT) || 6379,        // Porta do servidor Redis
    //password: 'sua-senha', // Senha do servidor Redis (se necessário)
  };
  