import PlansList from "../Plans/PlansList";

export default function PlansPage() {
    return (
        <div className="p-6 w-full">
            <h1 className="text-3xl font-bold mb-4">Choose a Subscription Plan</h1>
            <PlansList />
        </div>
    );
}
