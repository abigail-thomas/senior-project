import { useParams } from "react-router-dom";

function ViewDetails() {
    const { placeId } = useParams();

    return <div className="p-12">City detail for {placeId}</div>;
}

export default ViewDetails;