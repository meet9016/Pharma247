import React from 'react'

const Adminprotected = (props) => {
  const token = localStorage.getItem("token");

  if (!token || token === "undefined" || token === "null") {
    return null;
  }
  return (
    <div>
      {props.children}  
    </div>
  )
}

export default Adminprotected