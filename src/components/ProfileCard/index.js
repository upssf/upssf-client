import React from 'react';
import './styles.css'

function ProfileCard(props) {
    return (
        <div className="col-md-4 my-4">
            <div className="card profile-card-5">
                <div className="card-img-block">
                    <img className="card-img-top" src={"images/" + props.officer.image} alt="Card cap" />
                </div>
                <div className="card-body pt-0">
                    <h3 className="card-title">{props.officer.name}</h3>
                    <h5 className="card-title">{props.officer.position}</h5>
                    <p className="card-text">{props.officer.bio}</p>
                    {/* <a href="#" className="btn btn-primary">Go somewhere</a> */}
                </div>
            </div>
            {/* <p className="mt-3 w-100 float-left text-center"><strong>Profile</strong></p> */}
        </div>

    )
}

export default ProfileCard
