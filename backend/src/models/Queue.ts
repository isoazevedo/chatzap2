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
  BelongsToMany,
  HasMany,
  Default,
  BelongsTo,
  ForeignKey
} from "sequelize-typescript";
import QueueOption from "./QueueOption";
import User from "./User";
import UserQueue from "./UserQueue";

import Whatsapp from "./Whatsapp";
import WhatsappQueue from "./WhatsappQueue";
import Expedient from "./Expedient";

@Table
class Queue extends Model<Queue> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @AllowNull(false)
  @Unique
  @Column
  name: string;

  @AllowNull(false)
  @Unique
  @Column
  color: string;

  @Column
  greetingMessage: string;


  @Default(2)
  @Column
  timeIdlenessGren: number;
  
  @Default(4)
  @Column
  timeIdlenessYellow: number;
  
  @Default(6)
  @Column
  timeIdlenessOrange: number;
  
  @Default(0)
  @Column
  timeIdlenessRed: number;
  
  @Default(5)
  @Column
  timeOpeningGren: number;
  
  @Default(10)
  @Column
  timeOpeningYellow: number;
  
  @Default(15)
  @Column
  timeOpeningOrange: number;
  
  @Default(0)
  @Column
  timeOpeningRed: number;

  @ForeignKey(() => Expedient)
  @Column
  expedientId: number;
  @BelongsTo(() => Expedient)
  expedient: Expedient;
    
  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @BelongsToMany(() => Whatsapp, () => WhatsappQueue)
  whatsapps: Array<Whatsapp & { WhatsappQueue: WhatsappQueue }>;

  @BelongsToMany(() => User, () => UserQueue)
  users: Array<User & { UserQueue: UserQueue }>;

  @HasMany(() => QueueOption, {
    onDelete: 'DELETE',
    onUpdate: 'DELETE',
    hooks: true
  })
  options: QueueOption[];
}

export default Queue;
