import {
  Button,
  Card,
  Input,
  List,
  Modal,
  Result,
  Space,
  message,
} from "antd";
import { UnorderedListOutlined, EditOutlined } from "@ant-design/icons";
import React, { useEffect, useState, useRef } from "react";
import styled from "styled-components";
import axios from "axios";
import { TaskListGenerater } from "./TaskListGenerater";

const Container = styled.div`
  background-image: radial-gradient(circle at 30% 30%, #0a1f44, #281e5d, #4a306d, #000000);
  border: 2px red solid;
  height: 100vh;
  position: fixed;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  & .cardProp {
    width: 50%;
    border: 5px green double;
    height: 55%;
    position: relative;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #d9d9d9;
`;

const StyledButton = styled(Button)`
  border-radius: 0;
  flex: 1;
  border: none;
  box-shadow: none;
  &:first-child {
    border-right: 1px solid #d9d9d9;
  }
  &.active {
    background-color: #1890ff;
    color: white;
  }
`;

const TitleMeta = styled(Card.Meta)`
  & .ant-card-meta-title {
    font-weight: bold;
    font-size: 18px; 
  }
`;

export const Task = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [dataSource, setDataSource] = useState([]);
  const [isError, setIsError] = useState({
    status: true,
    message: "Data Not Found",
  });
  const [apiIntercepter, setApiIntercepter] = useState(false);
  const [filterStatus, setFilterStatus] = useState("pending");

  const inputRef = useRef(null);

  const addTask = () => {
    setIsModalOpen(true);
  };

  const onInputValueChange = (vlv) => {
    setInputValue(vlv);
  };

  const apiCallPost = async (vlv) => {
    await axios
      .post("http://127.0.0.1:8000/api/todo/", vlv)
      .then((result) => {
        setApiIntercepter(!apiIntercepter);
      })
      .catch((err) => {
        console.log(err, "post call Fail ");
      });
  };

  const apiCallDeleteAll = async () => {
    Modal.confirm({
      title: 'Are you sure you want to delete all tasks?',
      content: 'This action will remove all tasks permanently.',
      okText: 'Yes',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        await axios
          .delete("http://127.0.0.1:8000/api/todo/delete_all/")
          .then((result) => {
            setApiIntercepter(!apiIntercepter);
            message.success("All tasks have been deleted.");
            window.location.reload();
          })
          .catch((err) => {
            console.log(err, "delete call failed");
            message.error("Failed to delete all tasks. Try again.");
          });
      }
    });
  };

  const onSubmitHandler = () => {
    if (inputValue.length === 0 || typeof inputValue === "undefined") {
      message.error("Failed to take the task input, Try again");
    } else {
      const isDuplicate = dataSource.some(
        (task) => task.task_name.toLowerCase() === inputValue.toLowerCase()
      );
      if (isDuplicate) {
        message.error("Task already exists in the list");
        return;
      }

      let data = {
        task_name: inputValue,
        is_marked: false,
        is_deleted: false,
      };
      apiCallPost(data);
      message.success(`${inputValue} -- task has been added to the list`);
      setInputValue("");
      setIsModalOpen(false);
    }
  };

  useEffect(() => {
    const apiCall = async () => {
      await axios
        .get("http://127.0.0.1:8000/api/todo/")
        .then((result) => {
          let sourceDataFile = result.data;
          if (sourceDataFile.length < 1) {
            setIsError({ status: true, message: "Data Not Found" });
          } else {
            sourceDataFile = sourceDataFile.filter((i) => !i.is_deleted);
            setDataSource(sourceDataFile);
            setIsError({ status: false, message: "Error Free" });
          }
        })
        .catch((err) => {
          console.log("Failed err :  --", err);
        });
    };

    apiCall();
  }, [apiIntercepter]);

  const onChildChange = () => {
    setApiIntercepter(!apiIntercepter);
  };

  const filteredDataSource = dataSource
    .filter((task) =>
      filterStatus === "pending"
        ? !task.is_marked
        : task.is_marked
    )
    .filter((task) =>
      task.task_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

  const pendingCount = dataSource.filter(task => !task.is_marked).length;
  const completedCount = dataSource.filter(task => task.is_marked).length;

  useEffect(() => {
    if (isModalOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current.focus();
      }, 0);
    }
  }, [isModalOpen]);

  return (
    <Container>
      <Card
        className="cardProp"
        title={
          <TitleMeta
            avatar={<UnorderedListOutlined />}
            title="ToDo List"
          />
        }
      >
        <Space style={{ marginBottom: "16px", display: "flex", justifyContent: "space-between" }}>
          <Input
            placeholder="Search tasks"
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: 200 }}
          />
          <ButtonGroup>
            <StyledButton
              type={filterStatus === "pending" ? "primary" : "default"}
              onClick={() => setFilterStatus("pending")}
            >
              Pending
            </StyledButton>
            <StyledButton
              type={filterStatus === "completed" ? "primary" : "default"}
              onClick={() => setFilterStatus("completed")}
            >
              Completed
            </StyledButton>
          </ButtonGroup>
          <Button type="primary" size="large" onClick={addTask}>
            + Add
          </Button>
        </Space>
        {isError.status ? (
          <Result
            style={{ padding: "5px" }}
            status="warning"
            title="There are some problems with your operation."
            subTitle={isError.message}
          />
        ) : (
          <List
            dataSource={filteredDataSource}
            style={{ overflowY: "scroll", height: "190px" }}
            renderItem={(item, index) => (
              <List.Item>
                <TaskListGenerater
                  props={[item, index]}
                  outlet={onChildChange}
                />
              </List.Item>
            )}
          />
        )}
        <Button
          type="danger"
          style={{
            position: "absolute",
            bottom: "10px",
            right: "24px", 
            borderRadius: "5px", 
            backgroundColor: "#ff4d4f",
            color: "white"
          }}
          onClick={apiCallDeleteAll}
        >
          Clear All
        </Button>
        <div style={{ position: "absolute", bottom: "0px", left: "24px", fontSize: "17px" }}>
          {filterStatus === "pending" && pendingCount > 0 && (
            <p>You have {pendingCount} pending tasks</p>
          )}
          {filterStatus === "completed" && completedCount > 0 && (
            <p>You have completed {completedCount} tasks</p>
          )}
          {filterStatus === "completed" && completedCount === 0 && (
            <p>You have completed 0 tasks</p>
          )}
        </div>
      </Card>
      <Modal
        open={isModalOpen}
        onCancel={() => { 
          setIsModalOpen(false);
          setInputValue("");
        }}
        okText="Submit"
        onOk=	{onSubmitHandler}
      >
        <Input
          placeholder="Add Your Task"
          onChange={(e) => onInputValueChange(e.target.value)}
          value={inputValue}
          style={{ width: "95%" }}
          ref={inputRef}
          prefix={<EditOutlined style={{ color: 'rgba(0,0,0,.45)' }} />}
        />
      </Modal>
    </Container>
  );
};