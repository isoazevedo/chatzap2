import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  Default
} from "sequelize-typescript";

import { v4 as uuidv4 } from 'uuid';

@Table
class Integration extends Model<Integration> {
  @PrimaryKey
  @Default(()=>uuidv4())
  @Column
  id:string;

  @Column
  name:string;

  @Column
  apiUrl:string;

  @Column
  apiToken:string;

  @Column
  integrationType:string; 

  @Column
  message:string;
  
  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;


}

export default Integration;
