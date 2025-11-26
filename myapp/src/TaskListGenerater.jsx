import { Button, Checkbox, Input, Space, Modal, message } from "antd";
import { EditOutlined, DeleteOutlined, CheckOutlined, CloseOutlined } from "@ant-design/icons";
import React, { useState } from "react";
import styled from "styled-components";
import axios from "axios";

const TaskItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2px;

  &:hover .action-buttons {
    visibility: visible;
  }

  .task-content {
    flex: 1;
    display: flex;
    align-items: center;
    margin-right: 8px;
  }

  .checkbox {
    margin-right: 8px;
  }

  .action-buttons {
    visibility: hidden;
    transition: visibility 0.0s;
  }

  .action-buttons .ant-btn {
    margin-left: 4px;
  }
`;

const EditButton = styled(Button)`
  border-color: #00bcd4; 
  color: #00bcd4; 
  &:hover {
    border-color: #00acc1;
    color: #00acc1;
    background-color: transparent;
  }
`;

const DeleteButton = styled(Button)`
  border-color: #f44336;
  color: #f44336;
  &:hover {
    border-color: #c62828;
    color: #c62828;
    background-color: transparent;
  }
`;

export const TaskListGenerater = ({ props, outlet }) => {
  const [task, index] = props;
  const [isEditing, setIsEditing] = useState(false);
  const [editedValue, setEditedValue] = useState(task.task_name);

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleDeleteClick = () => {
    Modal.confirm({
      title: "Are you sure you want to delete this task?",
      onOk: async () => {
        try {
          await axios.delete(`http://127.0.0.1:8000/api/todo/${task.id}/`);
          message.success("Task deleted successfully!");
          outlet();
        } catch (error) {
          message.error("Failed to delete the task. Please try again.");
        }
      },
    });
  };

  const handleSaveClick = async () => {
    if (editedValue.trim() === "") {
      message.error("Task name cannot be empty.");
      return;
    }
    try {
      await axios.patch(`http://127.0.0.1:8000/api/todo/${task.id}/`, {
        task_name: editedValue,
      });
      message.success("Task updated successfully!");
      setIsEditing(false);
      outlet();
    } catch (error) {
      message.error("Failed to update the task. Please try again.");
    }
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    setEditedValue(task.task_name);
  };

  const handleCheckboxChange = (e) => {
    const updatedTask = {
      ...task,
      is_marked: e.target.checked,
    };
    axios.patch(`http://127.0.0.1:8000/api/todo/${task.id}/`, updatedTask)
      .then(() => {
        message.success("Task updated successfully!");
        outlet();
      })
      .catch((error) => {
        message.error("Failed to update the task. Please try again.");
        console.error(error);
      });
  };

  return (
    <TaskItem>
      <div className="task-content">
        <Checkbox
          checked={task.is_marked}
          onChange={handleCheckboxChange}
          className="checkbox"
        />
        {isEditing ? (
          <Input
            value={editedValue}
            onChange={(e) => setEditedValue(e.target.value)}
            onPressEnter={handleSaveClick}
            style={{ width: "calc(100% - 50px)" }}
          />
        ) : (
          <span
            style={{
              textDecoration: task.is_marked ? "line-through" : "none",
            }}
          >
            {task.task_name}
          </span>
        )}
      </div>

      <Space className="action-buttons">
        {isEditing ? (
          <>
            <Button
              shape="circle"
              icon={<CheckOutlined />}
              onClick={handleSaveClick}
              style={{ borderColor: '#00bcd4', color: '#00bcd4' }}
            />
            <Button
              shape="circle"
              icon={<CloseOutlined />}
              onClick={handleCancelClick}
              style={{ borderColor: '#00bcd4', color: '#00bcd4' }}
            />
          </>
        ) : (
          <>
            <EditButton
              shape="circle"
              icon={<EditOutlined />}
              onClick={handleEditClick}
            />
            <DeleteButton
              shape="circle"
              icon={<DeleteOutlined />}
              onClick={handleDeleteClick}
            />
          </>
        )}
      </Space>
    </TaskItem>
  );
};
