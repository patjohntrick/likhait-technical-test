class Api::CategoriesController < ApplicationController
  before_action :set_category, only: [ :update, :destroy ]

  def index
    categories = Category.order(:name)
    render json: categories
  end

  def create
    @category = Category.new(category_params)
    
    if @category.save
      render json: @category, status: :created
    else
      # Check if it's a uniqueness error
      if @category.errors[:name].any? { |msg| msg.include?("already exists") }
        render json: { error: "#{category_params[:name]} already exists" }, status: :conflict
      else
        render json: { error: @category.errors.full_messages.join(", ") }, status: :unprocessable_entity
      end
    end
  end

  def update
    if @category.update(category_params)
      render json: @category, status: :ok
    else
      # Check if it's a uniqueness error
      if @category.errors[:name].any? { |msg| msg.include?("already exists") }
        render json: { error: "#{category_params[:name]} already exists" }, status: :conflict
      else
        render json: { error: @category.errors.full_messages.join(", ") }, status: :unprocessable_entity
      end
    end
  end

  def destroy
    @category.destroy
    render json: { message: "Category deleted successfully" }, status: :ok
  end

  private

  def set_category
    @category = Category.find(params[:id])
  end

  def category_params
    params.require(:category).permit(:name)
  end
end
