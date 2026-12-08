import TransactionDetails from '../../components/TransactionDetails';

export default async function TransactionPage({ params }) {
  const { id } = await params;
  return <main className="page-shell"><TransactionDetails id={id} /></main>;
}
