class UpdateExpensesAddDate < ActiveRecord::Migration[7.2]
  def change
    # Add date column as nullable first if it doesn't exist
    unless column_exists?(:expenses, :date)
      add_column :expenses, :date, :date
    end
    
    # Set existing records to created_at date using raw SQL
    execute("UPDATE expenses SET date = DATE(created_at) WHERE date IS NULL")
    
    # Make the column NOT NULL
    change_column :expenses, :date, :date, null: false
    
    # Remove payer_name if it exists
    if column_exists?(:expenses, :payer_name)
      remove_column :expenses, :payer_name
    end
  end
end
