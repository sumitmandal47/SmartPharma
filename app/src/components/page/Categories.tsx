
  import Link from "next/link";

export default function Categories() {



  const categories = [
    {
      id: 1,
      name: "category 1",
    },
    {
      id: 2,
      name: "category 2",
    },
    {
      id: 3,
      name: "category 3",
    },
    {
      id: 4,
      name: "category 4",
    },
    {
      id: 5,
      name: "category 5",
    },
  ];

  return (
    <div>
      {categories.map((category) => (
        <Link to={`/category/${category.id}`}> 
            {category.name}
            <img src={category.image} alt={category.name} />
        </Link>
             
             
      ))}

    </div>
  );

}
