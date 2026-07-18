import { DataTypes } from "sequelize";
import { sequelize } from "../config/database";

const columnExists = (columns: Record<string, unknown>, columnName: string) =>
  Object.prototype.hasOwnProperty.call(columns, columnName);

export const runAppMigrations = async () => {
  const queryInterface = sequelize.getQueryInterface();

  const userColumns = await queryInterface.describeTable("users");
  if (!columnExists(userColumns, "daily_goal_schedule")) {
    await queryInterface.addColumn("users", "daily_goal_schedule", {
      type: DataTypes.JSON,
      allowNull: true
    });
  }

  const progressColumns = await queryInterface.describeTable("learning_progress");
  if (!columnExists(progressColumns, "first_learned_at")) {
    await queryInterface.addColumn("learning_progress", "first_learned_at", {
      type: DataTypes.DATE,
      allowNull: true
    });
  }
};
