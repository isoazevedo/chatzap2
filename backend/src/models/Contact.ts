import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  Unique,
  Default,
  HasMany,
  ForeignKey,
  BelongsTo
} from "sequelize-typescript";
import ContactCustomField from "./ContactCustomField";
import Schedule from "./Schedule";
import Ticket from "./Ticket";
import Queue from "./Queue";

@Table
class Contact extends Model<Contact> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @AllowNull(false)
  @Unique
  @Column
  number: string;

  @AllowNull(true)
  @Unique
  @Column
  lid: string;

  @AllowNull(true)
  @Unique
  @Default("jid")
  @Column
  lidOrJid: string;

  @AllowNull(false)
  @Default("")
  @Column
  email: string;

  @Column
  profilePicUrl: string;

  @Default(false)
  @Column
  isGroup: boolean;

  @CreatedAt
  createdAt: Date;

  @Column
  commandBot: string;

  @Default(-1)
  @Column
  countErrorsBot: number;

  @Column
  msgExpiration: number;


  @ForeignKey(() => Queue)
  @Default(null)
  @Column
  fixedQueueId: number;

  @BelongsTo(() => Queue, "fixedQueueId")
  queue: Queue;

  @UpdatedAt
  updatedAt: Date;

  @HasMany(() => Ticket)
  tickets: Ticket[];

  @HasMany(() => ContactCustomField)
  extraInfo: ContactCustomField[];

  @HasMany(() => Schedule, {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
    hooks: true
  })
  schedules: Schedule[];
}

export default Contact;
