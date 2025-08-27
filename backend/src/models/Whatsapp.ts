import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  Default,
  AllowNull,
  HasMany,
  Unique,
  BelongsToMany,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import Queue from "./Queue";
import Ticket from "./Ticket";
import WhatsappQueue from "./WhatsappQueue";

@Table
class Whatsapp extends Model<Whatsapp> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @AllowNull
  @Unique
  @Column(DataType.TEXT)
  name: string;

  @Column(DataType.TEXT)
  session: string;

  @Default(true)
  @Column(DataType.BOOLEAN)
  isMultidevice: boolean;

  @Column(DataType.TEXT)
  qrcode: string;

  @Default("whatsapp-web.js")
  @Column
  lib: string;

  @Column
  status: string;

  @Column
  battery: string;

  @Default("*Mensagem Automática:*\nAs chamadas de voz e vídeo estão desabilitas para esse WhatsApp, favor enviar uma mensagem de texto. Obrigado")
  @Column
  callReturnMessage:string;

  @Default(false)
  @Column
  callEnabled:boolean

  @Column
  plugged: boolean;

  @Column
  retries: number;

  @Column(DataType.TEXT)
  greetingMessage: string;

  @Default(false)
  @AllowNull
  @Column
  isDefault: boolean;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => Ticket)
  tickets: Ticket[];

  @BelongsToMany(() => Queue, () => WhatsappQueue)
  queues: Array<Queue & { WhatsappQueue: WhatsappQueue }>;

  @HasMany(() => WhatsappQueue)
  whatsappQueues: WhatsappQueue[];

  @Default(3)
  @Column
  countErrorsBot: number;

  @Default(3)
  @Column
  countMaxMsgReturnWebhook: number;


  @Default(25)
  @Column
  webhookLimitMinutes: number;

  @Default(0)
  @Column
  webhookLimitHours: number;

  @Column(DataType.VIRTUAL)
  get webhookLimitMilliseconds(): number | null {
    if (this.getDataValue("webhookLimitMinutes") >=0 && this.getDataValue("webhookLimitHours") >=0) {
      return (this.getDataValue("webhookLimitHours")*3600000)+(this.getDataValue("webhookLimitMinutes")*60000)
    }
    return null;
  }

  @Default("*Atendente virtual* desabilitado devido a tentativas incorretas digite # para ver as opções novamente.")
  @Column
  messageOnErrorsBot:string;

  @Column
  actionNoQueue:string;
  
  @Column
  actionMessageNoQueue:string;

  @Column
  webhookUrl:string;

  @Column
  timeNoQueue: number;

  @ForeignKey(() => Queue)
  @Column
  timeNoQueueQueueId: number;

  @BelongsTo(() => Queue)
  timeNoQueueQueue: Queue;

  @Column
  token: string;

  @Column(DataType.TEXT)
  farewellMessage: string;
}

export default Whatsapp;
