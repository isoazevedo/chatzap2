import Queue from 'bull'
import redisConfig from '../config/redis'

const QueueReceivedMessages = new Queue(`receiveMessages-${process.env.DB_NAME}`,redisConfig, 

{ defaultJobOptions: {removeOnComplete: true, removeOnFail: 300}}

);

export default QueueReceivedMessages